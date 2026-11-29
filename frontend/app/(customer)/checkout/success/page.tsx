"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();

  const orderNumber = searchParams.get("orderNumber");
  const orderId = searchParams.get("orderId");

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
          {/* Status Icon */}
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">
            <svg
              className="h-8 w-8 text-amber-600"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
          </div>

          {/* Heading */}
          <div className="text-center">
            <h1 className="mt-6 text-2xl font-black text-slate-900 sm:text-3xl">
              Order Created Successfully
            </h1>

            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
              Your order has been created and is awaiting payment. Complete
              your payment securely through Easy Pay to proceed with your
              order.
            </p>
          </div>

          {/* Order Number */}
          {orderNumber && (
            <div className="mt-6 rounded-xl bg-slate-50 px-5 py-4 text-center">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Order Number
              </p>

              <p className="mt-1 text-xl font-black tracking-wide text-slate-900">
                {orderNumber}
              </p>
            </div>
          )}

          {/* Payment Status */}
          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5">
            <p className="text-sm font-black text-amber-900">
              Payment required
            </p>

            <p className="mt-1 text-sm leading-6 text-amber-800">
              Your order is currently awaiting payment. Continue to Easy Pay
              to securely complete the transaction.
            </p>
          </div>

          {/* Easy Pay CTA */}
          {orderId && (
            <Link
              href={`/payments?orderId=${encodeURIComponent(orderId)}`}
              className="mt-8 flex w-full items-center justify-center rounded-xl bg-slate-900 px-6 py-4 text-base font-black text-white shadow-lg transition-all duration-200 hover:bg-slate-800 hover:shadow-xl"
            >
              Continue to Easy Pay
              <span className="ml-2 text-lg">→</span>
            </Link>
          )}

          {/* Secondary Actions */}
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/orders/regular"
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-black text-slate-700 transition hover:bg-slate-50"
            >
              View My Orders
            </Link>

            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-black text-slate-700 transition hover:bg-slate-50"
            >
              Continue Shopping
            </Link>
          </div>

          {/* Internal Reference */}
          {orderId && (
            <p className="mt-6 break-all text-center text-xs text-slate-400">
              Order reference: {orderId}
            </p>
          )}

          {/* Buyer Protection */}
          <div className="mt-8 border-t border-slate-100 pt-6 text-center">
            <p className="text-xs leading-5 text-slate-500">
              Motorpart buyer protection helps keep your order details,
              payment status, and delivery information securely associated
              with your account.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

function CheckoutSuccessFallback() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl">
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-slate-700" />

          <p className="mt-5 text-sm font-semibold text-slate-600">
            Loading order confirmation...
          </p>
        </div>
      </div>
    </main>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<CheckoutSuccessFallback />}>
      <CheckoutSuccessContent />
    </Suspense>
  );
}