import {
  BadGatewayException,
  Injectable,
} from '@nestjs/common';
import {
  PaymentGateway,
  PaymentGatewayInitializeResult,
  PaymentGatewayVerifyResult,
} from './payment-gateway.interface';

interface PaystackInitializeResponse {
  status: boolean;
  message: string;
  data?: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

interface PaystackVerifyResponse {
  status: boolean;
  message: string;
  data?: {
    id: number;
    status: string;
    reference: string;
    amount: number;
    currency: string;
    gateway_response?: string;
    paid_at?: string;
  };
}

@Injectable()
export class PaystackGateway implements PaymentGateway {
  private readonly apiUrl =
    process.env.PAYSTACK_API_URL || 'https://api.paystack.co';

  private get secretKey(): string {
    const key = process.env.PAYSTACK_SECRET_KEY;

    if (!key) {
      throw new Error(
        'PAYSTACK_SECRET_KEY is not configured.',
      );
    }

    return key;
  }

  async initialize(params: {
    reference: string;
    amount: number;
    currency: string;
    email: string;
    callbackUrl?: string;
    metadata?: Record<string, unknown>;
  }): Promise<PaymentGatewayInitializeResult> {
    const response = await fetch(
      `${this.apiUrl}/transaction/initialize`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.secretKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: params.email,
          amount: Math.round(params.amount * 100),
          currency: params.currency,
          reference: params.reference,
          callback_url: params.callbackUrl,
          metadata: params.metadata
            ? JSON.stringify(params.metadata)
            : undefined,
        }),
      },
    );

    const data =
      (await response.json()) as PaystackInitializeResponse;

    if (!response.ok || !data.status || !data.data) {
      throw new BadGatewayException(
        data.message || 'Unable to initialize Paystack payment.',
      );
    }

    return {
      success: true,
      reference: data.data.reference,
      authorizationUrl: data.data.authorization_url,
      accessCode: data.data.access_code,
      message: data.message,
    };
  }

  async verify(
    reference: string,
  ): Promise<PaymentGatewayVerifyResult> {
    const response = await fetch(
      `${this.apiUrl}/transaction/verify/${encodeURIComponent(reference)}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${this.secretKey}`,
        },
      },
    );

    const data =
      (await response.json()) as PaystackVerifyResponse;

    if (!response.ok || !data.data) {
      return {
        success: false,
        reference,
        status: 'FAILED',
        message:
          data.message || 'Unable to verify Paystack transaction.',
      };
    }

    const transaction = data.data;

    let status:
      | 'SUCCESS'
      | 'FAILED'
      | 'PENDING';

    switch (transaction.status) {
      case 'success':
        status = 'SUCCESS';
        break;

      case 'failed':
      case 'abandoned':
        status = 'FAILED';
        break;

      default:
        status = 'PENDING';
    }

    return {
      success: status === 'SUCCESS',
      reference: transaction.reference,
      status,
      amount: transaction.amount / 100,
      currency: transaction.currency,
      gatewayTransactionId:
        transaction.id?.toString(),
      message:
        transaction.gateway_response ||
        data.message,
    };
  }
}