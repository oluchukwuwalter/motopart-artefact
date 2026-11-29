export interface CheckoutPayload {
  deliveryName: string;
  deliveryPhone: string;
  deliveryEmail?: string;
  deliveryAddress: string;
  deliveryCity?: string;
  deliveryState?: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  inventoryId: string | null;
  productName: string;
  partNumber: string | null;
  vendorName: string | null;
  unitPrice: string | number;
  quantity: number;
  lineTotal: string | number;
  createdAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;

  status: string;
  paymentStatus: string;

  subtotal: string | number;
  deliveryFee: string | number;
  totalAmount: string | number;

  deliveryName: string;
  deliveryPhone: string;
  deliveryEmail: string | null;
  deliveryAddress: string;
  deliveryCity: string | null;
  deliveryState: string | null;

  createdAt: string;
  updatedAt: string;

  items: OrderItem[];
}

export interface CheckoutResponse {
  message: string;
  order: Order;
}

const backendRoot = (
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "http://localhost:3001/api/v1"
).replace(/\/api\/v1\/?$/, "");

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${backendRoot}${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  let data: any = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const error: any = new Error(
      data?.message ||
        "Unable to complete the request. Please try again.",
    );

    error.status = response.status;
    error.data = data;

    throw error;
  }

  return data as T;
}

export const ordersApiClient = {
  checkout(payload: CheckoutPayload) {
    return request<CheckoutResponse>("/orders/checkout", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};