export interface CartInventory {
  id: string;
  shopId: string;
  globalItemId: string;
  image: string | null;
  vehicleMake: string | null;
  vehicleModel: string | null;
  description: string | null;
  price: string | number;
  qtyAvailable: number;
  partNumber: string | null;
  shop: {
    id: string;
    businessName: string;
    shopNumber: string | null;
    bizPhone: string | null;
    bizEmail: string | null;
    preferredContact: string | null;
    market: {
      id: string;
      name: string;
      state: string;
    } | null;
    lane: {
      id: string;
      name: string;
    } | null;
  } | null;
  globalItem: {
    id: string;
    subCategoryId: string;
    name: string;
    description: string | null;
    images?: Array<{
      id: string;
      imageUrl?: string;
      url?: string;
    }>;
    subCategory?: {
      id: string;
      name: string;
      category?: {
        id: string;
        name: string;
      };
    };
  } | null;
}

export interface CartItem {
  id: string;
  inventoryId: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  inventory: CartInventory;
}

export interface Cart {
  id: string | null;
  userId: string;
  createdAt?: string;
  updatedAt?: string;
  items: CartItem[];
  itemCount: number;
  subtotal: number;
}

export interface AddToCartPayload {
  inventoryId: string;
  quantity: number;
}

export interface UpdateCartPayload {
  quantity: number;
}

const backendRoot =
  (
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

  if (!response.ok) {
    let message = "Unable to complete the request.";

    try {
      const data = await response.json();

      if (typeof data?.message === "string") {
        message = data.message;
      } else if (Array.isArray(data?.message)) {
        message = data.message.join(", ");
      }
    } catch {
      // Keep default message.
    }

    const error = new Error(message) as Error & {
      status?: number;
    };

    error.status = response.status;

    throw error;
  }

  return response.json();
}

export const cartApiClient = {
  getCart(): Promise<Cart> {
    return request<Cart>("/cart");
  },

  addToCart(payload: AddToCartPayload): Promise<Cart> {
    return request<Cart>("/cart", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateItem(
    itemId: string,
    payload: UpdateCartPayload,
  ): Promise<Cart> {
    return request<Cart>(`/cart/items/${itemId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  removeItem(itemId: string): Promise<Cart> {
    return request<Cart>(`/cart/items/${itemId}`, {
      method: "DELETE",
    });
  },

  clearCart(): Promise<Cart> {
    return request<Cart>("/cart", {
      method: "DELETE",
    });
  },
};