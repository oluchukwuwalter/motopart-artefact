"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { cartApiClient, Cart } from "@/lib/api/cart-client";


const formatNaira = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);

export default function CartView() {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingItemId, setUpdatingItemId] = useState<string | null>(null);
  const [removingItemId, setRemovingItemId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const loadCart = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await cartApiClient.getCart();
      setCart(data);
    } catch (err) {
      const error = err as Error & { status?: number };

      if (error.status === 401) {
        window.location.href =
          "/signin?returnTo=/cart";
        return;
      }

      setError(error.message || "Unable to load your cart.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const updateQuantity = async (
    itemId: string,
    quantity: number,
    available: number,
  ) => {
    if (quantity < 1 || quantity > available) {
      return;
    }

    try {
      setUpdatingItemId(itemId);
      setError("");

      const updatedCart = await cartApiClient.updateItem(
        itemId,
        { quantity },
      );

      setCart(updatedCart);
    } catch (err) {
      const error = err as Error;
      setError(error.message || "Unable to update quantity.");
    } finally {
      setUpdatingItemId(null);
    }
  };

  const removeItem = async (itemId: string) => {
    try {
      setRemovingItemId(itemId);
      setError("");

      const updatedCart =
        await cartApiClient.removeItem(itemId);

      setCart(updatedCart);
    } catch (err) {
      const error = err as Error;
      setError(error.message || "Unable to remove item.");
    } finally {
      setRemovingItemId(null);
    }
  };

  if (loading) {
    return (
      <main className="min-h-[60vh] bg-slate-50 px-4 py-12">
        <div className="mx-auto max-w-7xl">
          <div className="flex min-h-[300px] items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-btnbg" />
              <p className="text-sm font-medium text-slate-500">
                Loading your cart...
              </p>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (error && !cart) {
    return (
      <main className="min-h-[60vh] bg-slate-50 px-4 py-12">
        <div className="mx-auto max-w-xl">
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
            <h1 className="text-lg font-bold text-red-800">
              Unable to load cart
            </h1>

            <p className="mt-2 text-sm text-red-700">
              {error}
            </p>

            <button
              type="button"
              onClick={loadCart}
              className="mt-5 rounded-xl bg-btnbg px-5 py-3 text-sm font-bold text-white transition hover:opacity-90"
            >
              Try Again
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <main className="min-h-[60vh] bg-slate-50 px-4 py-12">
        <div className="mx-auto max-w-3xl">
          <div className="rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 text-4xl">
              🛒
            </div>

            <h1 className="mt-6 text-2xl font-black text-slate-900">
              Your cart is empty
            </h1>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
              Browse Motorpart vendors and add the parts you need
              to your cart.
            </p>

            <Link
              href="/"
              className="mt-7 inline-flex items-center justify-center rounded-xl bg-btnbg px-6 py-3 text-sm font-bold text-white transition hover:opacity-90"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[60vh] bg-slate-50 px-4 py-8 md:py-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-btnbg">
            Motorpart Marketplace
          </p>

          <h1 className="mt-2 text-3xl font-black text-slate-900 md:text-4xl">
            Shopping Cart
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Review your selected auto parts before proceeding to
            checkout.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          {/* CART ITEMS */}
          <section className="space-y-4">
            {cart.items.map((item) => {
              const inventory = item.inventory;

              const image =
                inventory.image ||
                inventory.globalItem?.images?.[0]?.imageUrl ||
                inventory.globalItem?.images?.[0]?.url ||
                "";

              const productName =
                inventory.globalItem?.name ||
                "Auto Spare Part";

              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:p-5"
                >
                  <div className="flex flex-col gap-5 sm:flex-row">
                    {/* IMAGE */}
                    <div className="h-32 w-full shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 sm:w-32">
                      {image ? (
                        <img
                          src={image}
                          alt={productName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-3xl text-slate-300">
                          🚗
                        </div>
                      )}
                    </div>

                    {/* PRODUCT */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <h2 className="text-lg font-black text-slate-900">
                            {productName}
                          </h2>

                          {(inventory.vehicleMake ||
                            inventory.vehicleModel) && (
                            <p className="mt-1 text-sm font-medium text-slate-500">
                              {inventory.vehicleMake}{" "}
                              {inventory.vehicleModel}
                            </p>
                          )}

                          {inventory.partNumber && (
                            <p className="mt-1 text-xs font-semibold text-slate-400">
                              Part No: {inventory.partNumber}
                            </p>
                          )}
                        </div>

                        <div className="text-left sm:text-right">
                          <p className="text-lg font-black text-slate-900">
                            {formatNaira(item.lineTotal)}
                          </p>

                          <p className="text-xs text-slate-400">
                            {formatNaira(item.unitPrice)} each
                          </p>
                        </div>
                      </div>

                      {/* VENDOR */}
                      {inventory.shop && (
                        <div className="mt-4 rounded-xl bg-slate-50 px-3 py-2.5">
                          <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                            Vendor
                          </p>

                          <p className="mt-1 text-sm font-bold text-slate-700">
                            {inventory.shop.businessName}
                          </p>

                          <p className="text-xs text-slate-500">
                            {inventory.shop.market?.name}
                            {inventory.shop.lane
                              ? ` • ${inventory.shop.lane.name}`
                              : ""}
                          </p>
                        </div>
                      )}

                      {/* ACTIONS */}
                      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-slate-400">
                            Quantity
                          </p>

                          <div className="flex h-10 items-center overflow-hidden rounded-lg border border-slate-200">
                            <button
                              type="button"
                              disabled={
                                updatingItemId === item.id ||
                                item.quantity <= 1
                              }
                              onClick={() =>
                                updateQuantity(
                                  item.id,
                                  item.quantity - 1,
                                  inventory.qtyAvailable,
                                )
                              }
                              className="h-full w-10 text-lg font-bold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              −
                            </button>

                            <span className="flex h-full min-w-10 items-center justify-center border-x border-slate-200 px-3 text-sm font-black text-slate-900">
                              {updatingItemId === item.id
                                ? "..."
                                : item.quantity}
                            </span>

                            <button
                              type="button"
                              disabled={
                                updatingItemId === item.id ||
                                item.quantity >=
                                  inventory.qtyAvailable
                              }
                              onClick={() =>
                                updateQuantity(
                                  item.id,
                                  item.quantity + 1,
                                  inventory.qtyAvailable,
                                )
                              }
                              className="h-full w-10 text-lg font-bold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              +
                            </button>
                          </div>

                          <p className="mt-1 text-xs text-slate-400">
                            {inventory.qtyAvailable} available
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={removingItemId === item.id}
                          onClick={() => removeItem(item.id)}
                          className="text-sm font-bold text-red-600 transition hover:text-red-700 disabled:opacity-50"
                        >
                          {removingItemId === item.id
                            ? "Removing..."
                            : "Remove"}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>

          {/* SUMMARY */}
          <aside className="lg:sticky lg:top-24 lg:h-fit">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-black text-slate-900">
                Order Summary
              </h2>

              <div className="mt-6 space-y-4 text-sm">
                <div className="flex items-center justify-between text-slate-500">
                  <span>
                    Items ({cart.itemCount})
                  </span>

                  <span className="font-semibold text-slate-700">
                    {formatNaira(cart.subtotal)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-slate-500">
                  <span>Delivery</span>

                  <span className="font-semibold text-slate-700">
                    Calculated at checkout
                  </span>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-slate-900">
                      Subtotal
                    </span>

                    <span className="text-xl font-black text-slate-900">
                      {formatNaira(cart.subtotal)}
                    </span>
                  </div>
                </div>
              </div>

            <Link
  href="/checkout"
  className="mt-6 flex w-full items-center justify-center rounded-xl bg-slate-900 px-5 py-4 text-base font-black text-white shadow-lg transition-all duration-200 hover:bg-slate-800 hover:shadow-xl"
>
  Proceed to Checkout
  <span className="ml-2 text-lg">→</span>
</Link>
              <Link
                href="/"
                className="mt-5 flex w-full items-center justify-center rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
              >
                Continue Shopping
              </Link>
            </div>

            <div className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
              <p className="text-sm font-black text-emerald-900">
                Buyer Protection
              </p>

              <p className="mt-1 text-xs leading-5 text-emerald-700">
                Your purchase will be protected through the Motorpart
                marketplace payment flow once checkout is enabled.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}