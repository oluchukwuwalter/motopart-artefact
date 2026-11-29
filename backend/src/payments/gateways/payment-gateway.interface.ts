export const PAYMENT_GATEWAY = 'PAYMENT_GATEWAY';
export interface PaymentGatewayInitializeResult {
  success: boolean;
  reference: string;
  authorizationUrl?: string;
  accessCode?: string;
  gatewayTransactionId?: string;
  message?: string;
}

export interface PaymentGatewayVerifyResult {
  success: boolean;
  reference: string;
  status: "SUCCESS" | "FAILED" | "PENDING";
  amount?: number;
  currency?: string;
  gatewayTransactionId?: string;
  message?: string;
}

export interface PaymentGateway {
  initialize(params: {
    reference: string;
    amount: number;
    currency: string;
    email: string;
    callbackUrl?: string;
    metadata?: Record<string, unknown>;
  }): Promise<PaymentGatewayInitializeResult>;

  verify(reference: string): Promise<PaymentGatewayVerifyResult>;
}