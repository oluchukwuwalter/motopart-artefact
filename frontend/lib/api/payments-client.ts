export interface InitializePaymentPayload {
  orderId: string;
}

export interface Payment {
  id: string;
  reference: string;
  amount: number;
  currency: string;
  status: string;
  orderId?: string;
  gateway?: string;
  gatewayTransactionId?: string | null;
  failureReason?: string | null;
  paidAt?: string | null;
  authorizationUrl?: string;
  accessCode?: string;
}

export interface PaymentOrder {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  subtotal?: number;
  deliveryFee?: number;
  totalAmount: number;
  currency?: string;
}

export interface InitializePaymentResponse {
  success: boolean;
  payment: Payment;
  order: PaymentOrder;
  customer?: {
    name?: string;
    email?: string;
    phone?: string;
  };
}

export interface PaymentDetailsResponse {
  id: string;
  reference: string;
  amount: number;
  currency: string;
  status: string;
  gateway: string;
  gatewayTransactionId: string | null;
  failureReason: string | null;
  paidAt: string | null;
  order: PaymentOrder;
}

export interface VerifyPaymentResponse {
  success: boolean;
  message?: string;
  reference: string;
  amount: number;
  currency: string;
  status: string;
  payment?: {
    reference: string;
    amount: number;
    currency: string;
    status: string;
  };
  order?: {
    id: string;
    orderNumber: string;
    paymentStatus: string;
  };
}

const backendRoot = (
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "http://localhost:3001/api/v1"
).replace(/\/api\/v1\/?$/, "");

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(
    `${backendRoot}${endpoint}`,
    {
      ...options,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    },
  );

  let data: any = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const error = new Error(
      data?.message ||
        "Unable to complete the payment request. Please try again.",
    ) as Error & {
      status?: number;
      data?: any;
    };

    error.status = response.status;
    error.data = data;

    throw error;
  }

  return data as T;
}

export const paymentsApiClient = {
  initialize(
    payload: InitializePaymentPayload,
  ): Promise<InitializePaymentResponse> {
    return request<InitializePaymentResponse>(
      "/payments/initialize",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );
  },

  getByReference(
    reference: string,
  ): Promise<PaymentDetailsResponse> {
    return request<PaymentDetailsResponse>(
      `/payments/${encodeURIComponent(reference)}`,
    );
  },

  verify(
    reference: string,
  ): Promise<VerifyPaymentResponse> {
    return request<VerifyPaymentResponse>(
      "/payments/verify",
      {
        method: "POST",
        body: JSON.stringify({
          reference,
        }),
      },
    );
  },
};