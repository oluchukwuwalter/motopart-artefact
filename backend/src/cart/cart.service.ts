import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) {}

  async getCart(userId: string) {
    const cart = await this.prisma.cart.findUnique({
      where: {
        userId,
      },
      include: {
        items: {
          include: {
            inventory: {
              include: {
                shop: {
                  select: {
                    id: true,
                    businessName: true,
                    shopNumber: true,
                    bizPhone: true,
                    bizEmail: true,
                    preferredContact: true,
                    market: {
                      select: {
                        id: true,
                        name: true,
                        state: true,
                      },
                    },
                    lane: {
                      select: {
                        id: true,
                        name: true,
                      },
                    },
                  },
                },
                globalItem: {
                  include: {
                    images: true,
                    subCategory: {
                      include: {
                        category: true,
                      },
                    },
                  },
                },
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });

    if (!cart) {
      return {
        id: null,
        userId,
        items: [],
        itemCount: 0,
        subtotal: 0,
      };
    }

    const items = cart.items.map((item) => ({
      id: item.id,
      inventoryId: item.inventoryId,
      quantity: item.quantity,
      unitPrice: Number(item.inventory.price),
      lineTotal: Number(item.inventory.price) * item.quantity,
      inventory: item.inventory,
    }));

    const itemCount = items.reduce(
      (total, item) => total + item.quantity,
      0,
    );

    const subtotal = items.reduce(
      (total, item) => total + item.lineTotal,
      0,
    );

    return {
      id: cart.id,
      userId: cart.userId,
      createdAt: cart.createdAt,
      updatedAt: cart.updatedAt,
      items,
      itemCount,
      subtotal,
    };
  }

  async addToCart(userId: string, dto: AddToCartDto) {
    const inventory = await this.prisma.vendorInventory.findUnique({
      where: {
        id: dto.inventoryId,
      },
      select: {
        id: true,
        price: true,
        qtyAvailable: true,
        shopId: true,
      },
    });

    if (!inventory) {
      throw new NotFoundException('Product not found.');
    }

    if (inventory.qtyAvailable <= 0) {
      throw new BadRequestException('This product is currently out of stock.');
    }

    if (dto.quantity > inventory.qtyAvailable) {
      throw new BadRequestException(
        `Only ${inventory.qtyAvailable} unit(s) are available.`,
      );
    }

    const cart = await this.prisma.cart.upsert({
      where: {
        userId,
      },
      create: {
        userId,
      },
      update: {},
    });

    const existingItem = await this.prisma.cartItem.findUnique({
      where: {
        cartId_inventoryId: {
          cartId: cart.id,
          inventoryId: dto.inventoryId,
        },
      },
    });

    if (existingItem) {
      const newQuantity = existingItem.quantity + dto.quantity;

      if (newQuantity > inventory.qtyAvailable) {
        throw new BadRequestException(
          `Only ${inventory.qtyAvailable} unit(s) are available.`,
        );
      }

      await this.prisma.cartItem.update({
        where: {
          id: existingItem.id,
        },
        data: {
          quantity: newQuantity,
        },
      });
    } else {
      await this.prisma.cartItem.create({
        data: {
          cartId: cart.id,
          inventoryId: dto.inventoryId,
          quantity: dto.quantity,
        },
      });
    }

    return this.getCart(userId);
  }

  async updateCartItem(
    userId: string,
    itemId: string,
    dto: UpdateCartItemDto,
  ) {
    const item = await this.prisma.cartItem.findFirst({
      where: {
        id: itemId,
        cart: {
          userId,
        },
      },
      include: {
        inventory: {
          select: {
            qtyAvailable: true,
          },
        },
      },
    });

    if (!item) {
      throw new NotFoundException('Cart item not found.');
    }

    if (dto.quantity > item.inventory.qtyAvailable) {
      throw new BadRequestException(
        `Only ${item.inventory.qtyAvailable} unit(s) are available.`,
      );
    }

    await this.prisma.cartItem.update({
      where: {
        id: item.id,
      },
      data: {
        quantity: dto.quantity,
      },
    });

    return this.getCart(userId);
  }

  async removeCartItem(userId: string, itemId: string) {
    const item = await this.prisma.cartItem.findFirst({
      where: {
        id: itemId,
        cart: {
          userId,
        },
      },
    });

    if (!item) {
      throw new NotFoundException('Cart item not found.');
    }

    await this.prisma.cartItem.delete({
      where: {
        id: item.id,
      },
    });

    return this.getCart(userId);
  }

  async clearCart(userId: string) {
    const cart = await this.prisma.cart.findUnique({
      where: {
        userId,
      },
    });

    if (!cart) {
      return {
        id: null,
        userId,
        items: [],
        itemCount: 0,
        subtotal: 0,
      };
    }

    await this.prisma.cartItem.deleteMany({
      where: {
        cartId: cart.id,
      },
    });

    return this.getCart(userId);
  }
}