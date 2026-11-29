"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { paymentsApiClient } from "@/lib/api/payments-client";

type PaymentStatus = "SUCCESS" | "FAILED" | "PENDING";

function normaliseStatus(value: unknown): PaymentStatus {
  const status = String(value ?? "").toUpperCase();

  if (status === "SUCCESS") return "SUCCESS";
  if (status === "FAILED") return "FAILED";
  return "PENDING";
}

function formatAmount(value: unknown) {
  const amount = Number(value);

  if (!Number.isFinite(amount)) return "—";

  return `₦${amount.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(value: unknown) {
  if (!value) return null;

  const date = new Date(String(value));

  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function PaymentResultContent() {
  const searchParams = useSearchParams();

  const reference = searchParams.get("reference");
  const callbackMessage = searchParams.get("message");

  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<PaymentStatus>("PENDING");
  const [payment, setPayment] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadPayment = useCallback(async (isRefresh = false) => {
    if (!reference) {
      setLoading(false);
      setStatus("PENDING");
      setError("No payment reference was provided. Check your orders before trying to pay again.");
      return;
    }

    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError(null);

    try {
      const result = await paymentsApiClient.getByReference(reference);
      setPayment(result);
      setStatus(normaliseStatus(result?.status));

      if (normaliseStatus(result?.status) === "PENDING") {
        setError(null);
      }
    } catch (err: any) {
      // A callback URL is not proof of payment. If the backend cannot
      // verify the transaction, never display a success state from the URL.
      setStatus("PENDING");
      setError(
        err?.message ||
          callbackMessage ||
          "We couldn't retrieve the payment status. Please check again shortly.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [reference, callbackMessage]);

  useEffect(() => {
    void loadPayment();
  }, [loadPayment]);

  if (loading) {
    return (
      <main className="container py-5">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-6">
            <section className="card border-0 shadow-sm rounded-4">
              <div className="card-body p-5 text-center">
                <div
                  className="spinner-border text-success mb-3"
                  role="status"
                  aria-label="Loading"
                />
                <h1 className="h4 fw-bold mb-2">Confirming your payment</h1>
                <p className="text-secondary mb-0">
                  Please wait while we retrieve your transaction status securely.
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    );
  }

  const isSuccess = status === "SUCCESS";
  const isFailed = status === "FAILED";
  const isPending = status === "PENDING";
  const transactionDate = formatDate(
    payment?.paidAt ?? payment?.createdAt ?? payment?.updatedAt,
  );

  const heading = isSuccess
    ? "Payment successful"
    : isFailed
      ? "Payment unsuccessful"
      : "Payment awaiting confirmation";

  const description = isSuccess
    ? "Thank you. Your payment has been verified and your order is on its way to the next step."
    : isFailed
      ? "We couldn't confirm a successful payment for this transaction. You can review your order before trying again."
      : "Your transaction has not yet been confirmed. Please check the status again before attempting another payment.";

  const statusClass = isSuccess
    ? "text-bg-success"
    : isFailed
      ? "text-bg-danger"
      : "text-bg-warning";

  return (
    <main className="container py-4 py-lg-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-9 col-lg-7 col-xl-6">
          <section className="card border-0 shadow rounded-4 overflow-hidden">
            <div
              className={`px-4 px-md-5 pt-5 pb-4 text-center ${
                isSuccess
                  ? "bg-success-subtle"
                  : isFailed
                    ? "bg-danger-subtle"
                    : "bg-warning-subtle"
              }`}
            >
              <div
                className={`d-inline-flex align-items-center justify-content-center rounded-circle border border-2 mb-3 ${
                  isSuccess
                    ? "border-success text-success"
                    : isFailed
                      ? "border-danger text-danger"
                      : "border-warning text-warning-emphasis"
                }`}
                style={{ width: 76, height: 76, fontSize: "2.5rem" }}
                aria-hidden="true"
              >
                {isSuccess ? "✓" : isFailed ? "×" : "…"}
              </div>

              <p className="text-uppercase small fw-semibold letter-spacing mb-2">
                Motorpart · Secure checkout
              </p>
              <h1 className="h2 fw-bold mb-3">{heading}</h1>
              <p className="text-secondary mb-0">{description}</p>
            </div>

            <div className="card-body p-4 p-md-5">
              {payment ? (
                <>
                  <div className="text-center mb-4">
                    <div className="small text-secondary mb-1">
                      {isSuccess ? "Amount paid" : "Transaction amount"}
                    </div>
                    <div className="display-6 fw-bold text-dark">
                      {formatAmount(payment.amount)}
                    </div>
                    <span className={`badge rounded-pill mt-2 px-3 py-2 ${statusClass}`}>
                      {status === "SUCCESS"
                        ? "Payment confirmed"
                        : status === "FAILED"
                          ? "Payment failed"
                          : "Awaiting confirmation"}
                    </span>
                  </div>

                  <hr className="my-4" />

                  <h2 className="h6 fw-bold mb-3">Transaction summary</h2>
                  <dl className="mb-0">
                    {payment.order?.orderNumber && (
                      <div className="d-flex justify-content-between align-items-start gap-3 py-2">
                        <dt className="small text-secondary fw-normal mb-0">
                          Order number
                        </dt>
                        <dd className="fw-semibold text-end mb-0">
                          {payment.order.orderNumber}
                        </dd>
                      </div>
                    )}

                    <div className="d-flex justify-content-between align-items-start gap-3 py-2">
                      <dt className="small text-secondary fw-normal mb-0">
                        Payment reference
                      </dt>
                      <dd className="fw-semibold text-end text-break mb-0" style={{ maxWidth: "65%" }}>
                        {payment.reference || reference || "—"}
                      </dd>
                    </div>

                    <div className="d-flex justify-content-between align-items-start gap-3 py-2">
                      <dt className="small text-secondary fw-normal mb-0">
                        Payment method
                      </dt>
                      <dd className="fw-semibold text-end mb-0">
                        {payment.gateway === "PAYSTACK" ? "Paystack" : payment.gateway || "Online payment"}
                      </dd>
                    </div>

                    {transactionDate && (
                      <div className="d-flex justify-content-between align-items-start gap-3 py-2">
                        <dt className="small text-secondary fw-normal mb-0">
                          Transaction date
                        </dt>
                        <dd className="fw-semibold text-end mb-0">{transactionDate}</dd>
                      </div>
                    )}

                    <div className="d-flex justify-content-between align-items-start gap-3 py-2">
                      <dt className="small text-secondary fw-normal mb-0">
                        Status
                      </dt>
                      <dd className="fw-semibold text-end mb-0">{status}</dd>
                    </div>
                  </dl>
                </>
              ) : (
                <div className="alert alert-light border rounded-3" role="status">
                  <p className="fw-semibold mb-1">Transaction details unavailable</p>
                  <p className="small text-secondary mb-0">
                    {error || "We couldn't retrieve the details for this transaction."}
                  </p>
                </div>
              )}

              {error && payment && (
                <div className="alert alert-warning mt-3 mb-0" role="alert">
                  {error}
                </div>
              )}

              {isPending && (
                <div className="alert alert-warning d-flex gap-2 align-items-start mt-4 mb-0" role="status">
                  <span aria-hidden="true">ⓘ</span>
                  <div className="small">
                    <strong>Before you try again:</strong> a delayed confirmation does not necessarily mean the payment failed. Check the status first to avoid making a duplicate payment.
                  </div>
                </div>
              )}

              <div className="d-grid gap-2 mt-4">
                {isSuccess && (
                  <Link href="/orders/regular" className="btn btn-success btn-lg">
                    View my orders
                  </Link>
                )}

                {isFailed && (
                  <Link
                    href="/orders/regular"
                    className="btn btn-dark btn-lg"
                  >
                    Review my orders
                  </Link>
                )}

                {isPending && (
                  <button
                    type="button"
                    className="btn btn-dark btn-lg"
                    onClick={() => void loadPayment(true)}
                    disabled={refreshing || !reference}
                  >
                    {refreshing ? "Checking status…" : "Check payment status"}
                  </button>
                )}

                <Link href="/" className="btn btn-outline-secondary btn-lg">
                  Continue shopping
                </Link>
              </div>

              <div className="text-center mt-4 pt-3 border-top">
                <p className="small text-secondary mb-1">
                  Your payment status is retrieved securely from Motorpart.
                </p>
                <p className="small text-secondary mb-0">
                  Easy Pay · A product of Zimcore Enterprise Suits
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

export default function PaymentResultPage() {
  return (
    <Suspense
      fallback={
        <main className="container py-5">
          <div className="text-center py-5">
            <div className="spinner-border text-success" role="status" aria-label="Loading" />
            <p className="mt-3 text-secondary">Loading payment result…</p>
          </div>
        </main>
      }
    >
      <PaymentResultContent />
    </Suspense>
  );
}
