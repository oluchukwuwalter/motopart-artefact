"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { paymentsApiClient } from "@/lib/api/payments-client";

function PaymentsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const orderId = searchParams.get("orderId");

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [payment, setPayment] = useState<any>(null);
  const [order, setOrder] = useState<any>(null);

  useEffect(() => {
    if (!orderId) {
      setError("No order was provided for payment.");
      setLoading(false);
      return;
    }

    const initializePayment = async () => {
      try {
        setLoading(true);
        setError(null);

        /*
         * IMPORTANT:
         * Keep the payload as an object.
         * Do not change this to initialize(orderId).
         */
        const result = await paymentsApiClient.initialize({
          orderId,
        });

        setPayment(result.payment);
        setOrder(result.order);
      } catch (err: any) {
        const message =
          err?.message || "Unable to initialize payment.";

        if (
          message.toLowerCase().includes("401") ||
          message.toLowerCase().includes("unauthorized")
        ) {
          router.push(
            `/signin?returnTo=${encodeURIComponent(
              `/payments?orderId=${orderId}`,
            )}`,
          );
          return;
        }

        setError(message);
      } finally {
        setLoading(false);
      }
    };

    initializePayment();
  }, [orderId, router]);

  const handleProceedToPayment = () => {
    if (!payment?.authorizationUrl) {
      setError(
        "Paystack payment authorization is not available.",
      );
      return;
    }

    setProcessing(true);

    window.location.href = payment.authorizationUrl;
  };

  const formattedAmount = Number(
    payment?.amount || 0,
  ).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  /*
   * ---------------------------------------------------------
   * LOADING STATE
   * ---------------------------------------------------------
   */
  if (loading) {
    return (
      <main className="min-h-[calc(100vh-120px)] bg-slate-50 px-4 py-10">
        <div className="mx-auto flex min-h-[500px] max-w-4xl items-center justify-center">
          <div className="text-center">
            <div
              className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-slate-700"
              role="status"
              aria-hidden="true"
            />

            <p className="mt-4 text-sm font-semibold text-slate-600">
              Initializing Easy Pay...
            </p>
          </div>
        </div>
      </main>
    );
  }

  /*
   * ---------------------------------------------------------
   * ERROR STATE
   * ---------------------------------------------------------
   */
  if (error) {
    return (
      <main className="min-h-[calc(100vh-120px)] bg-slate-50 px-4 py-10">
        <div className="mx-auto max-w-lg">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="p-6 text-center sm:p-8">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 8v5" />
                  <path d="M12 16h.01" />
                </svg>
              </div>

              <h2 className="mt-5 text-xl font-black text-slate-900">
                Payment Initialization Failed
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                {error}
              </p>

              <button
                type="button"
                onClick={() => router.push("/cart")}
                className="mt-6 w-full rounded-xl bg-slate-950 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-slate-800"
              >
                Return to Cart
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  /*
   * ---------------------------------------------------------
   * MAIN EASY PAY PAGE
   * ---------------------------------------------------------
   */
  return (
    <main className="min-h-[calc(100vh-120px)] bg-slate-50 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto w-full max-w-4xl">

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          {/* =================================================
              HEADER
              ================================================= */}
          <div className="border-b border-slate-100 px-5 py-5 sm:px-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

              {/* Easy Pay branding */}
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <rect
                      x="3"
                      y="5"
                      width="18"
                      height="14"
                      rx="2.5"
                    />
                    <path d="M3 10h18" />
                    <path d="M7 15h3" />
                  </svg>
                </div>

                <div>
                  <h1 className="text-lg font-black tracking-tight text-slate-900">
                    EASY PAY
                  </h1>

                  <p className="text-xs font-medium text-slate-500">
                    Secure Payments with Ease
                  </p>
                </div>
              </div>

              {/* Secure badge */}
              <div className="flex w-fit items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[10px] font-black uppercase tracking-wide text-emerald-700">
                <svg
                  width="11"
                  height="11"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect
                    x="5"
                    y="11"
                    width="14"
                    height="9"
                    rx="2"
                  />
                  <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                </svg>

                Secure Payment
              </div>
            </div>

            <p className="mt-4 text-xs leading-5 text-slate-500">
              Complete your Motorpart order payment securely through Easy Pay.
            </p>
          </div>

          {/* =================================================
              TWO-COLUMN PAYMENT CONTENT
              ================================================= */}
          <div className="grid gap-5 px-5 py-5 sm:px-7 lg:grid-cols-2">

            {/* =================================================
                LEFT COLUMN
                ================================================= */}
            <div className="space-y-5">

              {/* AMOUNT TO PAY */}
              <section className="rounded-xl bg-slate-950 px-5 py-5 text-white">
                <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                  Amount to Pay
                </p>

                <div className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">
                  ₦{formattedAmount}
                </div>

                <div className="mt-3 flex items-center gap-2 text-xs font-medium text-emerald-400">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />

                  Payment transaction initialized
                </div>
              </section>

              {/* PAYMENT DETAILS */}
              <section className="rounded-xl border border-slate-200 bg-white p-5">
                <h2 className="text-sm font-black text-slate-900">
                  Payment Details
                </h2>

                <div className="mt-5 space-y-4">

                  {/* Order Number */}
                  <div className="flex items-start justify-between gap-5">
                    <span className="text-xs text-slate-500">
                      Order Number
                    </span>

                    <span className="max-w-[60%] text-right text-xs font-bold text-slate-800">
                      {order?.orderNumber}
                    </span>
                  </div>

                  {/* Payment Reference */}
                  <div className="flex items-start justify-between gap-5">
                    <span className="text-xs text-slate-500">
                      Payment Reference
                    </span>

                    <span className="max-w-[60%] break-all text-right text-xs font-bold text-slate-800">
                      {payment?.reference}
                    </span>
                  </div>

                  {/* Currency */}
                  <div className="flex items-center justify-between gap-5">
                    <span className="text-xs text-slate-500">
                      Currency
                    </span>

                    <span className="text-xs font-bold text-slate-800">
                      {payment?.currency || "NGN"}
                    </span>
                  </div>

                  {/* Status */}
                  <div className="flex items-center justify-between gap-5">
                    <span className="text-xs text-slate-500">
                      Payment Status
                    </span>

                    <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-amber-700">
                      {payment?.status}
                    </span>
                  </div>
                </div>
              </section>

              {/* ORDER INFORMATION */}
              <section className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <h2 className="text-xs font-black text-slate-800">
                  Order Information
                </h2>

                <div className="mt-3 space-y-2 text-xs text-slate-500">
                  <div className="flex justify-between gap-4">
                    <span>Motorpart Order</span>

                    <span className="font-semibold text-slate-700">
                      {order?.orderNumber}
                    </span>
                  </div>

                  <div className="flex justify-between gap-4">
                    <span>Payment Method</span>

                    <span className="font-semibold text-slate-700">
                      Easy Pay
                    </span>
                  </div>
                </div>
              </section>
            </div>

            {/* =================================================
                RIGHT COLUMN
                ================================================= */}
            <div className="flex flex-col space-y-5">

              {/* EASY PAY READY */}
              <section className="rounded-xl border border-purple-200 bg-purple-50 p-5">
                <div className="flex gap-3">

                  <div className="mt-0.5 shrink-0 text-purple-700">
                    <svg
                      width="19"
                      height="19"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M12 3l9 4v5c0 5-3.5 8-9 9-5.5-1-9-4-9-9V7l9-4z" />
                      <path d="M9 12l2 2 4-4" />
                    </svg>
                  </div>

                  <div>
                    <p className="text-sm font-black text-purple-900">
                      Easy Pay is ready
                    </p>

                    <p className="mt-1.5 text-xs leading-5 text-purple-700">
                      Your payment transaction has been created successfully.
                      You will be securely connected to Paystack to complete
                      your payment.
                    </p>
                  </div>
                </div>
              </section>

              {/* SECURE PAYMENT ACTION */}
              <section className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="mb-4">
                  <h2 className="text-sm font-black text-slate-900">
                    Complete Your Payment
                  </h2>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Click below to continue to Paystack&apos;s secure payment
                    checkout.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={
                    processing ||
                    !payment?.authorizationUrl
                  }
                  onClick={handleProceedToPayment}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-3.5 text-sm font-black text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <rect
                      x="5"
                      y="11"
                      width="14"
                      height="9"
                      rx="2"
                    />

                    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                  </svg>

                  {processing
                    ? "Redirecting to Paystack..."
                    : "Proceed to Secure Payment"}
                </button>
              </section>

              {/* PAYMENT GATEWAY */}
              <section className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 py-5 text-center">
                <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-600 shadow-sm">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <rect
                      x="5"
                      y="11"
                      width="14"
                      height="9"
                      rx="2"
                    />

                    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                  </svg>
                </div>

                <p className="mt-3 text-xs font-black text-slate-800">
                  Payment Gateway Integration
                </p>

                <p className="mx-auto mt-2 max-w-sm text-[10px] leading-5 text-slate-500">
                  Easy Pay securely connects you to Paystack for payment
                  authorization. Your order will only be marked as paid after
                  the payment is confirmed by the server.
                </p>
              </section>

              {/* SECURITY NOTICE */}
              <section className="rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-4">
                <div className="flex items-start gap-3">
                  <svg
                    className="mt-0.5 shrink-0 text-emerald-700"
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M12 3l9 4v5c0 5-3.5 8-9 9-5.5-1-9-4-9-9V7l9-4z" />
                    <path d="M9 12l2 2 4-4" />
                  </svg>

                  <div>
                    <p className="text-xs font-black text-emerald-900">
                      Secure Payment Processing
                    </p>

                    <p className="mt-1 text-[10px] leading-5 text-emerald-700">
                      Your payment is securely processed through Paystack.
                      Motorpart confirms your order only after the payment
                      has been verified by the server.
                    </p>
                  </div>
                </div>
              </section>
            </div>
          </div>

          {/* =================================================
              FOOTER
              ================================================= */}
          <div className="border-t border-slate-100 px-5 py-4 sm:px-7">
            <div className="flex flex-col items-center justify-between gap-2 text-[10px] text-slate-400 sm:flex-row">

              <span className="flex items-center gap-1">
                <svg
                  width="11"
                  height="11"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect
                    x="5"
                    y="11"
                    width="14"
                    height="9"
                    rx="2"
                  />

                  <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                </svg>

                Secure payment processing
              </span>

              <span>
                A product of Zimcore Enterprise Suits
              </span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function PaymentsPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-[calc(100vh-120px)] bg-slate-50 px-4 py-10">
          <div className="mx-auto flex min-h-[500px] max-w-4xl items-center justify-center">
            <div className="text-center">
              <div
                className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-slate-700"
                role="status"
                aria-hidden="true"
              />

              <p className="mt-4 text-sm font-semibold text-slate-600">
                Loading Easy Pay...
              </p>
            </div>
          </div>
        </main>
      }
    >
      <PaymentsPageContent />
    </Suspense>
  );
}