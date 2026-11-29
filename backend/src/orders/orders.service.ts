import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { CheckoutDto } from './dto/checkout.dto';

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async checkout(userId: string, dto: CheckoutDto) {
    return this.prisma.$transaction(
      async (tx) => {
        const cart = await tx.cart.findUnique({
          where: {
            userId,
          },
          include: {
            items: {
              include: {
                inventory: {
                  include: {
                    globalItem: true,
                    shop: true,
                  },
                },
              },
            },
          },
        });

        if (!cart || cart.items.length === 0) {
          throw new BadRequestException(
            'Your cart is empty. Add products before checkout.',
          );
        }

        /*
         * Validate the cart before creating the order.
         */
        for (const cartItem of cart.items) {
          const inventory = cartItem.inventory;

          if (!inventory) {
            throw new NotFoundException(
              'One of the products in your cart is no longer available.',
            );
          }

          if (cartItem.quantity < 1) {
            throw new BadRequestException(
              'Invalid product quantity in your cart.',
            );
          }

          if (inventory.qtyAvailable < cartItem.quantity) {
            throw new BadRequestException(
              `${inventory.globalItem.name} does not have enough stock. Available quantity: ${inventory.qtyAvailable}.`,
            );
          }
        }

        /*
         * Calculate the product subtotal using the current
         * inventory prices.
         */
        let subtotal = new Prisma.Decimal(0);

        for (const cartItem of cart.items) {
          const lineTotal = new Prisma.Decimal(
            cartItem.inventory.price,
          ).mul(cartItem.quantity);

          subtotal = subtotal.add(lineTotal);
        }

        /*
         * Order financial components.
         *
         * These are intentionally initialized to zero for now.
         * They are stored separately so that delivery, handling,
         * VAT and discounts can be introduced later without
         * changing the checkout/payment flow.
         */
        const deliveryFee = new Prisma.Decimal(0);
        const handlingFee = new Prisma.Decimal(0);
        const vatAmount = new Prisma.Decimal(0);
        const discountAmount = new Prisma.Decimal(0);

        /*
         * Calculate the final amount payable.
         *
         * Future pricing components can be populated above
         * without changing the payment integration.
         */
        const totalAmount = subtotal
          .add(deliveryFee)
          .add(handlingFee)
          .add(vatAmount)
          .sub(discountAmount);

        /*
         * Generate a human-readable Motorpart order number.
         */
        const orderNumber = await this.generateOrderNumber(tx);

        /*
         * Create the order.
         */
        const order = await tx.order.create({
          data: {
            orderNumber,
            userId,

            status: 'PENDING_PAYMENT',
            paymentStatus: 'UNPAID',

            subtotal,
            deliveryFee,
            handlingFee,
            vatAmount,
            discountAmount,
            totalAmount,

            deliveryName: dto.deliveryName,
            deliveryPhone: dto.deliveryPhone,
            deliveryEmail: dto.deliveryEmail || null,
            deliveryAddress: dto.deliveryAddress,
            deliveryCity: dto.deliveryCity || null,
            deliveryState: dto.deliveryState || null,

            items: {
              create: cart.items.map((cartItem) => {
                const inventory = cartItem.inventory;

                const lineTotal = new Prisma.Decimal(
                  inventory.price,
                ).mul(cartItem.quantity);

                return {
                  inventoryId: inventory.id,
                  productName: inventory.globalItem.name,
                  partNumber: inventory.partNumber || null,
                  vendorName: inventory.shop.businessName,
                  unitPrice: inventory.price,
                  quantity: cartItem.quantity,
                  lineTotal,
                };
              }),
            },
          },
          include: {
            items: true,
          },
        });

        /*
         * Reduce inventory stock atomically.
         *
         * The qtyAvailable condition prevents two customers
         * from successfully purchasing the same final stock.
         */
        for (const cartItem of cart.items) {
          const updatedInventory = await tx.vendorInventory.updateMany({
            where: {
              id: cartItem.inventoryId,
              qtyAvailable: {
                gte: cartItem.quantity,
              },
            },
            data: {
              qtyAvailable: {
                decrement: cartItem.quantity,
              },
            },
          });

          if (updatedInventory.count !== 1) {
            throw new BadRequestException(
              `${cartItem.inventory.globalItem.name} is no longer available in the requested quantity.`,
            );
          }
        }

        /*
         * Clear the cart only after the order and stock
         * changes have succeeded.
         */
        await tx.cartItem.deleteMany({
          where: {
            cartId: cart.id,
          },
        });

        return {
          message: 'Checkout completed successfully.',
          order,
        };
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      },
    );
  }

  private async generateOrderNumber(
    tx: Prisma.TransactionClient,
  ): Promise<string> {
    for (let attempt = 0; attempt < 5; attempt++) {
      const timestamp = Date.now().toString().slice(-8);
      const random = Math.floor(1000 + Math.random() * 9000);

      const orderNumber = `MP-${timestamp}-${random}`;

      const existing = await tx.order.findUnique({
        where: {
          orderNumber,
        },
        select: {
          id: true,
        },
      });

      if (!existing) {
        return orderNumber;
      }
    }

    throw new BadRequestException(
      'Unable to generate a unique order number. Please try again.',
    );
  }
}