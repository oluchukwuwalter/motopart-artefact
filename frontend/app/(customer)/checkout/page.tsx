"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingCart,
} from "lucide-react";

import { cartApiClient } from "@/lib/api/cart-client";
import { ordersApiClient } from "@/lib/api/orders-client";

interface CheckoutCartItem {
  id: string;
  inventoryId: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  inventory: {
    id: string;
    image: string;
    vehicleMake: string;
    vehicleModel: string;
    price: string | number;
    qtyAvailable: number;
    partNumber: string | null;
    globalItem: {
      name: string;
    };
    shop: {
      businessName: string;
      shopNumber: string;
    };
  };
}

interface CheckoutCart {
  items: CheckoutCartItem[];
  itemCount: number;
  subtotal: number;
}

export default function CheckoutPage() {
  const router = useRouter();

  const [cart, setCart] = useState<CheckoutCart | null>(null);
  const [isLoadingCart, setIsLoadingCart] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [deliveryName, setDeliveryName] = useState("");
  const [deliveryPhone, setDeliveryPhone] = useState("");
  const [deliveryEmail, setDeliveryEmail] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryCity, setDeliveryCity] = useState("");
  const [deliveryState, setDeliveryState] = useState("");

  useEffect(() => {
    const loadCart = async () => {
      try {
        const data = await cartApiClient.getCart();

        if (!data?.items?.length) {
          router.replace("/cart");
          return;
        }

        setCart(data);
      } catch (err: any) {
        if (err?.status === 401) {
          router.replace(
            `/signin?returnTo=${encodeURIComponent("/checkout")}`,
          );
          return;
        }

        setError(
          err?.message ||
            "Unable to load your cart. Please try again.",
        );
      } finally {
        setIsLoadingCart(false);
      }
    };

    loadCart();
  }, [router]);

  const formatNaira = (amount: number | string) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0,
    }).format(Number(amount));

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!cart || cart.items.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const response = await ordersApiClient.checkout({
        deliveryName: deliveryName.trim(),
        deliveryPhone: deliveryPhone.trim(),
        deliveryEmail: deliveryEmail.trim() || undefined,
        deliveryAddress: deliveryAddress.trim(),
        deliveryCity: deliveryCity.trim() || undefined,
        deliveryState: deliveryState.trim() || undefined,
      });

      router.push(
        `/checkout/success?orderNumber=${encodeURIComponent(
          response.order.orderNumber,
        )}&orderId=${encodeURIComponent(response.order.id)}`,
      );
    } catch (err: any) {
      if (err?.status === 401) {
        router.push(
          `/signin?returnTo=${encodeURIComponent("/checkout")}`,
        );
        return;
      }

      setError(
        err?.message ||
          "Unable to place your order. Please check your information and try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingCart) {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />

          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
            <div className="h-[500px] animate-pulse rounded-2xl bg-white" />
            <div className="h-[350px] animate-pulse rounded-2xl bg-white" />
          </div>
        </div>
      </main>
    );
  }

  if (!cart || cart.items.length === 0) {
    return null;
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/cart"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-emerald-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Cart
        </Link>

        <div className="mb-8">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-100 p-3">
              <ShoppingCart className="h-6 w-6 text-emerald-700" />
            </div>

            <div>
              <h1 className="text-3xl font-bold text-slate-900">
                Checkout
              </h1>

              <p className="mt-1 text-sm text-slate-600">
                Provide your delivery details and review your order.
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <form
            onSubmit={handleSubmit}
            className="space-y-6"
          >
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-lg bg-emerald-50 p-2">
                  <MapPin className="h-5 w-5 text-emerald-700" />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Delivery Information
                  </h2>

                  <p className="text-sm text-slate-500">
                    Where should we deliver your order?
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="deliveryName"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Full Name
                  </label>

                  <input
                    id="deliveryName"
                    type="text"
                    value={deliveryName}
                    onChange={(e) =>
                      setDeliveryName(e.target.value)
                    }
                    required
                    maxLength={255}
                    placeholder="Enter your full name"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="deliveryPhone"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Phone Number
                  </label>

                  <input
                    id="deliveryPhone"
                    type="tel"
                    value={deliveryPhone}
                    onChange={(e) =>
                      setDeliveryPhone(e.target.value)
                    }
                    required
                    maxLength={20}
                    placeholder="080..."
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="deliveryEmail"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Email Address
                  </label>

                  <input
                    id="deliveryEmail"
                    type="email"
                    value={deliveryEmail}
                    onChange={(e) =>
                      setDeliveryEmail(e.target.value)
                    }
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="deliveryAddress"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Delivery Address
                  </label>

                  <textarea
                    id="deliveryAddress"
                    value={deliveryAddress}
                    onChange={(e) =>
                      setDeliveryAddress(e.target.value)
                    }
                    required
                    minLength={5}
                    maxLength={1000}
                    rows={4}
                    placeholder="Enter your complete delivery address"
                    className="w-full resize-none rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="deliveryCity"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    City
                  </label>

                  <input
                    id="deliveryCity"
                    type="text"
                    value={deliveryCity}
                    onChange={(e) =>
                      setDeliveryCity(e.target.value)
                    }
                    maxLength={255}
                    placeholder="e.g. Enugu"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="deliveryState"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    State
                  </label>

                  <input
                    id="deliveryState"
                    type="text"
                    value={deliveryState}
                    onChange={(e) =>
                      setDeliveryState(e.target.value)
                    }
                    maxLength={255}
                    placeholder="e.g. Enugu State"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
              <div className="flex gap-3">
                <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" />

                <div>
                  <h3 className="font-bold text-emerald-900">
                    Buyer Protection
                  </h3>

                  <p className="mt-1 text-sm leading-6 text-emerald-800">
                    Your order will be recorded securely. Payment
                    will be handled through Motorpart&apos;s Easy Pay
                    payment flow after your order is created.
                  </p>
                </div>
              </div>
            </section>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-4 font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <CheckCircle2 className="h-5 w-5" />

              {isSubmitting
                ? "Placing Order..."
                : "Place Order"}
            </button>
          </form>

          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-6">
            <div className="mb-5 flex items-center gap-3">
              <Package className="h-6 w-6 text-emerald-700" />

              <h2 className="text-xl font-bold text-slate-900">
                Order Summary
              </h2>
            </div>

            <div className="space-y-4">
              {cart.items.map((cartItem) => (
                <div
                  key={cartItem.id}
                  className="border-b border-slate-100 pb-4"
                >
                  <div className="flex gap-3">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                      {cartItem.inventory.image ? (
                        <img
                          src={cartItem.inventory.image}
                          alt={cartItem.inventory.globalItem.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-slate-400">
                          No image
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-bold text-slate-900">
                        {cartItem.inventory.globalItem.name}
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        {cartItem.inventory.vehicleMake}{" "}
                        {cartItem.inventory.vehicleModel}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Qty: {cartItem.quantity}
                      </p>
                    </div>

                    <div className="text-right text-sm font-bold text-slate-900">
                      {formatNaira(cartItem.lineTotal)}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-3">
              <div className="flex justify-between text-sm text-slate-600">
                <span>Items</span>
                <span>{cart.itemCount}</span>
              </div>

              <div className="flex justify-between text-sm text-slate-600">
                <span>Subtotal</span>
                <span>{formatNaira(cart.subtotal)}</span>
              </div>

              <div className="flex justify-between text-sm text-slate-600">
                <span>Delivery</span>
                <span>₦0</span>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <div className="flex justify-between">
                  <span className="text-lg font-bold text-slate-900">
                    Total
                  </span>

                  <span className="text-xl font-extrabold text-emerald-700">
                    {formatNaira(cart.subtotal)}
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}