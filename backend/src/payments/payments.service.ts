import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  PAYMENT_GATEWAY,
  PaymentGateway,
} from './gateways/payment-gateway.interface';

@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,

    @Inject(PAYMENT_GATEWAY)
    private readonly paymentGateway: PaymentGateway,
  ) {}

  private generateReference(): string {
    const random = Math.random()
      .toString(16)
      .substring(2, 14)
      .toUpperCase();

    return `EP-${Date.now()}-${random}`;
  }

  async initializePayment(
  userId: string,
  orderId: string,
) {
  const order = await this.prisma.order.findFirst({
    where: {
      id: orderId,
      userId,
    },
    include: {
      user: true,
    },
  });

  if (!order) {
    throw new NotFoundException(
      'Order not found.',
    );
  }

  if (order.paymentStatus === 'PAID') {
    throw new BadRequestException(
      'This order has already been paid.',
    );
  }

  if (order.status === 'CANCELLED') {
    throw new BadRequestException(
      'Cancelled orders cannot be paid.',
    );
  }

  const email =
    order.deliveryEmail ||
    order.user.email;

  if (!email) {
    throw new BadRequestException(
      'A customer email address is required for payment.',
    );
  }

  /*
   * Reuse an existing payment attempt first.
   *
   * If Paystack tells us that the reference has
   * already been used, the old attempt will be
   * marked as FAILED and a new payment attempt
   * with a fresh reference will be created.
   */
  let payment =
    await this.prisma.payment.findFirst({
      where: {
        orderId: order.id,
        status: {
          in: ['INITIATED', 'PENDING'],
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

  if (!payment) {
    payment =
      await this.prisma.payment.create({
        data: {
          orderId: order.id,
          reference:
            this.generateReference(),
          gateway: 'PAYSTACK',
          amount: order.totalAmount,
          currency: 'NGN',
          status: 'INITIATED',
        },
      });
  }

  const initializeGatewayPayment =
    async (
      paymentRecord: typeof payment,
    ) => {
      return this.paymentGateway.initialize({
        reference:
          paymentRecord.reference,
        amount:
          Number(order.totalAmount),
        currency: 'NGN',
        email,
        callbackUrl:
          process.env.PAYSTACK_CALLBACK_URL,
        metadata: {
          orderId: order.id,
          orderNumber:
            order.orderNumber,
          paymentId:
            paymentRecord.id,
          source: 'motorpart',
        },
      });
    };

  let gatewayResult;

  try {
    gatewayResult =
      await initializeGatewayPayment(
        payment,
      );
  } catch (error: any) {
    const gatewayMessage =
      String(
        error?.response?.data?.message ||
        error?.response?.data?.data?.message ||
        error?.message ||
        '',
      );

    const isDuplicateReference =
      gatewayMessage
        .toLowerCase()
        .includes(
          'duplicate transaction reference',
        ) ||
      gatewayMessage
        .toLowerCase()
        .includes(
          'duplicate transaction',
        );

    /*
     * Only create a new payment attempt when
     * Paystack confirms that the reference has
     * already been used.
     */
    if (!isDuplicateReference) {
      throw error;
    }

    /*
     * Preserve the old payment attempt for audit
     * purposes instead of deleting it.
     */
    await this.prisma.payment.update({
      where: {
        id: payment.id,
      },
      data: {
        status: 'FAILED',
        failureReason:
          'Superseded because the Paystack transaction reference was already used.',
      },
    });

    /*
     * Generate a fresh local reference and create
     * a completely new payment attempt.
     */
    payment =
      await this.prisma.payment.create({
        data: {
          orderId: order.id,
          reference:
            this.generateReference(),
          gateway: 'PAYSTACK',
          amount: order.totalAmount,
          currency: 'NGN',
          status: 'INITIATED',
        },
      });

    /*
     * Retry Paystack with the new reference.
     */
    gatewayResult =
      await initializeGatewayPayment(
        payment,
      );
  }

  await this.prisma.payment.update({
    where: {
      id: payment.id,
    },
    data: {
      gateway: 'PAYSTACK',
      status: 'INITIATED',
      failureReason: null,
    },
  });

  return {
    success: true,

    payment: {
      id: payment.id,
      reference:
        gatewayResult.reference,
      gateway: 'PAYSTACK',
      amount: payment.amount,
      currency: payment.currency,
      status: 'INITIATED',
      authorizationUrl:
        gatewayResult.authorizationUrl,
      accessCode:
        gatewayResult.accessCode,
    },

    order: {
      id: order.id,
      orderNumber:
        order.orderNumber,
      totalAmount:
        order.totalAmount,
      currency: 'NGN',
      paymentStatus:
        order.paymentStatus,
      status: order.status,
    },

    customer: {
      email,
    },
  };
}

  async getPaymentByReference(userId: string, reference: string) {
  const payment = await this.prisma.payment.findFirst({
    where: {
      reference,
      order: {
        userId,
      },
    },
    include: {
      order: true,
    },
  });

  if (!payment) {
    throw new NotFoundException('Payment not found.');
  }

  return payment;
}


async verifyPaymentForUser(userId: string, reference: string) {
  const payment = await this.prisma.payment.findFirst({
    where: {
      reference,
      order: {
        userId,
      },
    },
  });

  if (!payment) {
    throw new NotFoundException('Payment not found.');
  }

  return this.verifyPayment(reference);
}
  async verifyPayment(
    reference: string,
  ) {
    const payment =
      await this.prisma.payment.findUnique({
        where: {
          reference,
        },
        include: {
          order: true,
        },
      });

    if (!payment) {
      throw new NotFoundException(
        'Payment not found.',
      );
    }

    /*
     * Idempotency:
     * If this payment has already been confirmed,
     * do not create another state transition.
     */
    if (payment.status === 'SUCCESS') {
      return {
        success: true,
        reference: payment.reference,
        status: 'SUCCESS',
        amount: Number(payment.amount),
        currency: payment.currency,
        message: 'Payment already verified.',
      };
    }

    const result =
      await this.paymentGateway.verify(
        reference,
      );

    /*
     * Never trust the browser/callback alone.
     * Verify the amount returned by Paystack.
     */
    if (
      result.status === 'SUCCESS' &&
      (
        result.amount === undefined ||
        Number(result.amount) !==
          Number(payment.amount)
      )
    ) {
      await this.prisma.payment.update({
        where: {
          id: payment.id,
        },
        data: {
          status: 'FAILED',
          failureReason:
            'Payment amount mismatch.',
        },
      });

      throw new BadRequestException(
        'Payment amount does not match the order amount.',
      );
    }

    if (
      result.status === 'SUCCESS' &&
      result.currency &&
      result.currency !== payment.currency
    ) {
      await this.prisma.payment.update({
        where: {
          id: payment.id,
        },
        data: {
          status: 'FAILED',
          failureReason:
            'Payment currency mismatch.',
        },
      });

      throw new BadRequestException(
        'Payment currency does not match the order currency.',
      );
    }

    if (result.status === 'SUCCESS') {
      const updatedPayment =
        await this.prisma.$transaction(
          async (tx) => {
            const updated =
              await tx.payment.update({
                where: {
                  id: payment.id,
                },
                data: {
                  status: 'SUCCESS',
                  paidAt: new Date(),
                  gatewayTransactionId:
                    result.gatewayTransactionId,
                  failureReason: null,
                },
              });

            await tx.order.update({
              where: {
                id: payment.orderId,
              },
              data: {
                paymentStatus: 'PAID',
                status: 'PAID',
              },
            });

            return updated;
          },
        );

      return {
        success: true,
        reference: updatedPayment.reference,
        status: 'SUCCESS',
        amount: Number(updatedPayment.amount),
        currency: updatedPayment.currency,
        gatewayTransactionId:
          updatedPayment.gatewayTransactionId,
        message:
          'Payment verified successfully.',
      };
    }

    if (result.status === 'FAILED') {
      await this.prisma.payment.update({
        where: {
          id: payment.id,
        },
        data: {
          status: 'FAILED',
          failureReason:
            result.message || 'Payment failed.',
        },
      });

      await this.prisma.order.update({
        where: {
          id: payment.orderId,
        },
        data: {
          paymentStatus: 'FAILED',
        },
      });

      return {
        success: false,
        reference: payment.reference,
        status: 'FAILED',
        amount: Number(payment.amount),
        currency: payment.currency,
        message:
          result.message || 'Payment failed.',
      };
    }

    await this.prisma.payment.update({
      where: {
        id: payment.id,
      },
      data: {
        status: 'PENDING',
      },
    });

    return {
      success: false,
      reference: payment.reference,
      status: 'PENDING',
      amount: Number(payment.amount),
      currency: payment.currency,
      message:
        result.message ||
        'Payment is still being processed.',
    };
  }

  async handleWebhook(
    signature: string | undefined,
    rawBody: Buffer | undefined,
    body: any,
  ) {
    const crypto = await import('crypto');

    const secret = process.env.PAYSTACK_SECRET_KEY;

    if (!secret) {
      throw new Error(
        'PAYSTACK_SECRET_KEY is not configured.',
      );
    }

    if (!signature || !rawBody) {
      throw new BadRequestException(
        'Missing Paystack webhook signature.',
      );
    }

    const expectedSignature =
      crypto
        .createHmac('sha512', secret)
        .update(rawBody)
        .digest('hex');

    const signaturesMatch =
      expectedSignature === signature;

    if (!signaturesMatch) {
      throw new BadRequestException(
        'Invalid Paystack webhook signature.',
      );
    }

    if (
      body?.event !== 'charge.success'
    ) {
      return {
        received: true,
        processed: false,
      };
    }

    const reference =
      body?.data?.reference;

    if (!reference) {
      return {
        received: true,
        processed: false,
      };
    }

    /*
     * Verify directly with Paystack again.
     * This gives us an authoritative amount/status
     * before changing the order to PAID.
     */
    const result =
      await this.verifyPayment(reference);

    return {
      received: true,
      processed: true,
      payment: result,
    };
  }
}