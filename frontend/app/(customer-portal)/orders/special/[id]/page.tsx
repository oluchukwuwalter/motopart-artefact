"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  FileText,
  Loader2,
  MessageCircle,
  Package,
  Send,
  Truck,
  UserRound,
  X,
} from "lucide-react";

import { specialOrderApiClient } from "@/lib/api/special-order-client";

/* ============================================================
   TYPES
============================================================ */

interface SpecialOrderAttachment {
  id: string;
  fileName?: string;
  fileUrl?: string;
  url?: string;
  createdAt?: string;
}

interface SpecialOrderMessage {
  id: string;
  message: string;
  senderType: string;
  createdAt: string;
}

interface SpecialOrderStatusHistory {
  id: string;
  statusType?: string;
  fromStatus?: string | null;
  toStatus?: string;
  comment?: string | null;
  changedBy?: string | null;
  createdAt: string;
}

interface SpecialOrder {
  id: string;
  referenceNumber: string;

  partName: string;
  partNumber?: string | null;
  partDescription?: string | null;
  quantity: number;

  vehicleName: string;
  vehicleMake: string;
  vehicleModel: string;
  vehicleYear: number;
  chassisNumber?: string | null;

  faultDescription?: string | null;
  additionalInformation?: string | null;

  status: string;

  paymentStatus?: string | null;
  paymentMethod?: string | null;
  deliveryStatus?: string | null;

  approvedAt?: string | null;
  confirmedAt?: string | null;

  createdAt: string;
  updatedAt?: string;

  attachments?: SpecialOrderAttachment[];
  messages?: SpecialOrderMessage[];
  statusHistory?: SpecialOrderStatusHistory[];
}

/* ============================================================
   CONSTANTS
============================================================ */

const PAYMENT_METHOD_PAY_ON_DELIVERY =
  "PAY_ON_DELIVERY";

const PAYMENT_METHOD_PAY_IMMEDIATELY =
  "PAY_IMMEDIATELY";

const statusStyles: Record<string, string> = {
  PENDING:
    "bg-amber-50 text-amber-700 border-amber-200",

  INFORMATION_REQUIRED:
    "bg-orange-50 text-orange-700 border-orange-200",

  APPROVED:
    "bg-blue-50 text-blue-700 border-blue-200",

  CONFIRMED:
    "bg-indigo-50 text-indigo-700 border-indigo-200",

  COMPLETED:
    "bg-emerald-50 text-emerald-700 border-emerald-200",

  DECLINED:
    "bg-red-50 text-red-700 border-red-200",

  CANCELLED:
    "bg-slate-100 text-slate-600 border-slate-200",
};

/* ============================================================
   HELPERS
============================================================ */

function formatStatus(
  status?: string | null,
) {
  if (!status) {
    return "Unknown";
  }

  return status
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase(),
    );
}

function formatDate(
  value?: string | null,
) {
  if (!value) {
    return "Not available";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/* ============================================================
   PAGE
============================================================ */

export default function SpecialOrderDetailsPage() {
  const params = useParams();

  const orderId =
    typeof params?.id === "string"
      ? params.id
      : Array.isArray(params?.id)
        ? params.id[0]
        : "";

  /* ==========================================================
     STATE
  ========================================================== */

  const [order, setOrder] =
    useState<SpecialOrder | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [errorMessage, setErrorMessage] =
    useState("");

  const [message, setMessage] =
    useState("");

  const [isSendingMessage, setIsSendingMessage] =
    useState(false);

  const [isConfirming, setIsConfirming] =
    useState(false);

  const [showConfirmDialog, setShowConfirmDialog] =
    useState(false);

  const [paymentMethod, setPaymentMethod] =
    useState(PAYMENT_METHOD_PAY_ON_DELIVERY);

  /* ==========================================================
     LOAD ORDER
  ========================================================== */

  const loadOrder = async () => {
    if (!orderId) {
      setErrorMessage(
        "The Special Order ID is missing.",
      );

      setIsLoading(false);

      return;
    }

    try {
      setIsLoading(true);
      setErrorMessage("");

      const response =
        await specialOrderApiClient.get<SpecialOrder>(
          `/special-orders/${orderId}`,
        );

      setOrder(response.data);
    } catch (error: any) {
      console.error(
        "Unable to load Special Order:",
        error,
      );

      const backendMessage =
        error?.response?.data?.message;

      setErrorMessage(
        Array.isArray(backendMessage)
          ? backendMessage.join(", ")
          : backendMessage ||
              "Unable to load this Special Order.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  /* ==========================================================
     INITIAL LOAD
  ========================================================== */

  useEffect(() => {
    loadOrder();
  }, [orderId]);

  /* ==========================================================
     SEND CUSTOMER MESSAGE
  ========================================================== */

  const handleSendMessage = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    const trimmedMessage =
      message.trim();

    if (
      !trimmedMessage ||
      !orderId
    ) {
      return;
    }

    try {
      setIsSendingMessage(true);

      await specialOrderApiClient.post(
        `/special-orders/${orderId}/messages`,
        {
          message: trimmedMessage,
        },
      );

      setMessage("");

      await loadOrder();
    } catch (error: any) {
      console.error(
        "Unable to send Special Order message:",
        error,
      );

      const backendMessage =
        error?.response?.data?.message;

      alert(
        Array.isArray(backendMessage)
          ? backendMessage.join(", ")
          : backendMessage ||
              "Unable to send your message.",
      );
    } finally {
      setIsSendingMessage(false);
    }
  };

  /* ==========================================================
     OPEN CONFIRMATION DIALOG
  ========================================================== */

  const handleOpenConfirmDialog = () => {
    if (!order) {
      return;
    }

    if (order.status !== "APPROVED") {
      return;
    }

    setPaymentMethod(
      PAYMENT_METHOD_PAY_ON_DELIVERY,
    );

    setShowConfirmDialog(true);
  };

  /* ==========================================================
     CLOSE CONFIRMATION DIALOG
  ========================================================== */

  const handleCloseConfirmDialog = () => {
    if (isConfirming) {
      return;
    }

    setShowConfirmDialog(false);
  };

  /* ==========================================================
     CONFIRM SPECIAL ORDER
  ========================================================== */

  const handleConfirmOrder = async () => {
    if (!orderId || !order) {
      return;
    }

    if (order.status !== "APPROVED") {
      return;
    }

    try {
      setIsConfirming(true);

      const response =
        await specialOrderApiClient.patch<SpecialOrder>(
          `/special-orders/${orderId}/confirm`,
          {
            paymentMethod,
          },
        );

      setOrder(response.data);

      setShowConfirmDialog(false);
    } catch (error: any) {
      console.error(
        "Unable to confirm Special Order:",
        error,
      );

      const backendMessage =
        error?.response?.data?.message;

      alert(
        Array.isArray(backendMessage)
          ? backendMessage.join(", ")
          : backendMessage ||
              "Unable to confirm this Special Order.",
      );
    } finally {
      setIsConfirming(false);
    }
  };

  /* ==========================================================
     LOADING STATE
  ========================================================== */

  if (isLoading) {
    return (
      <main className="min-h-[calc(100vh-68px)] bg-[#f5f7fa]">
        <div className="flex min-h-[500px] items-center justify-center">
          <div className="flex items-center gap-3 text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin" />

            <span className="text-sm font-medium">
              Loading Special Order...
            </span>
          </div>
        </div>
      </main>
    );
  }

  /* ==========================================================
     ERROR STATE
  ========================================================== */

  if (errorMessage || !order) {
    return (
      <main className="min-h-[calc(100vh-68px)] bg-[#f5f7fa]">
        <div className="mx-auto flex min-h-[500px] max-w-3xl items-center justify-center px-4">
          <div className="w-full rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Package className="h-7 w-7" />
            </div>

            <h1 className="mt-5 text-xl font-extrabold text-slate-900">
              Unable to Load Special Order
            </h1>

            <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-500">
              {errorMessage ||
                "The requested Special Order could not be found."}
            </p>

            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={loadOrder}
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#172033] px-5 text-sm font-bold text-white hover:bg-[#24304a]"
              >
                Try Again
              </button>

              <Link
                href="/orders/special"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                Back to Special Orders
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  /* ==========================================================
     DERIVED DATA
  ========================================================== */

  const statusClass =
    statusStyles[order.status] ||
    "bg-slate-100 text-slate-600 border-slate-200";

  const attachments =
    order.attachments || [];

  const messages =
    order.messages || [];

  const statusHistory =
    order.statusHistory || [];

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <>
      <main className="space-y-6">
        {/* ====================================================
            BACK LINK
        ==================================================== */}

        <div>
          <Link
            href="/orders/special"
            className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 transition hover:text-[#b96d38]"
          >
            <ArrowLeft className="h-4 w-4" />

            Back to Special Orders
          </Link>
        </div>

        {/* ====================================================
            HEADER
        ==================================================== */}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 bg-gradient-to-r from-white to-orange-50/50 px-5 py-6 sm:px-7">
            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
              <div>
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-[#d2834b]">
                    <Package className="h-5 w-5" />
                  </div>

                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#d2834b]">
                      Special Order
                    </p>

                    <h1 className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">
                      {order.referenceNumber}
                    </h1>
                  </div>
                </div>

                <p className="mt-3 text-sm text-slate-500">
                  Submitted{" "}
                  {formatDate(order.createdAt)}
                </p>
              </div>

              <div
                className={`inline-flex w-fit items-center rounded-full border px-4 py-2 text-sm font-extrabold ${statusClass}`}
              >
                {formatStatus(order.status)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 divide-y divide-slate-100 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="p-5">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                Part
              </p>

              <p className="mt-2 font-bold text-slate-900">
                {order.partName}
              </p>
            </div>

            <div className="p-5">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                Quantity
              </p>

              <p className="mt-2 font-bold text-slate-900">
                {order.quantity}
              </p>
            </div>

            <div className="p-5">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                Vehicle
              </p>

              <p className="mt-2 font-bold text-slate-900">
                {order.vehicleName ||
                  `${order.vehicleMake} ${order.vehicleModel}`}
              </p>
            </div>
          </div>
        </section>

        {/* ====================================================
            MAIN CONTENT
        ==================================================== */}

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-6">
            {/* ==================================================
                ORDER INFORMATION
            ================================================== */}

            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
                <h2 className="text-base font-extrabold text-slate-900">
                  Order Information
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Details supplied with your Special Order.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-x-8 gap-y-6 px-5 py-6 sm:grid-cols-2 sm:px-6">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                    Part Name
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {order.partName}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                    Part Number / OEM
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {order.partNumber ||
                      "Not provided"}
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                    Part Description
                  </p>

                  <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                    {order.partDescription ||
                      "No description provided."}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                    Quantity
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {order.quantity}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                    Chassis Number
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {order.chassisNumber ||
                      "Not provided"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                    Vehicle Make
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {order.vehicleMake}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                    Vehicle Model
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {order.vehicleModel}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                    Vehicle Year
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {order.vehicleYear}
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                    Fault Description
                  </p>

                  <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                    {order.faultDescription ||
                      "No fault description provided."}
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                    Additional Information
                  </p>

                  <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                    {order.additionalInformation ||
                      "No additional information provided."}
                  </p>
                </div>
              </div>
            </section>

            {/* ==================================================
                ATTACHMENTS
            ================================================== */}

            {attachments.length > 0 && (
              <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
                  <h2 className="text-base font-extrabold text-slate-900">
                    Attachments
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Files attached to this Special Order.
                  </p>
                </div>

                <div className="space-y-3 px-5 py-5 sm:px-6">
                  {attachments.map(
                    (attachment) => {
                      const url =
                        attachment.fileUrl ||
                        attachment.url;

                      return (
                        <div
                          key={attachment.id}
                          className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-slate-500">
                              <FileText className="h-4 w-4" />
                            </div>

                            <p className="truncate text-sm font-semibold text-slate-700">
                              {attachment.fileName ||
                                "Attached file"}
                            </p>
                          </div>

                          {url && (
                            <a
                              href={url}
                              target="_blank"
                              rel="noreferrer"
                              className="shrink-0 text-sm font-bold text-[#b96d38] hover:text-[#8f5128]"
                            >
                              View
                            </a>
                          )}
                        </div>
                      );
                    },
                  )}
                </div>
              </section>
            )}

            {/* ==================================================
                MESSAGES
            ================================================== */}

            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <MessageCircle className="h-5 w-5" />
                  </div>

                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">
                      Messages
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Communication regarding this order.
                    </p>
                  </div>
                </div>
              </div>

              {/* Conversation */}
              <div className="max-h-[460px] space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
                {messages.length === 0 ? (
                  <div className="py-8 text-center">
                    <MessageCircle className="mx-auto h-8 w-8 text-slate-300" />

                    <p className="mt-3 text-sm text-slate-500">
                      No messages yet.
                    </p>
                  </div>
                ) : (
                  messages.map((item) => {
                    const isCustomer =
                      item.senderType ===
                      "CUSTOMER";

                    return (
                      <div
                        key={item.id}
                        className={`flex ${
                          isCustomer
                            ? "justify-end"
                            : "justify-start"
                        }`}
                      >
                        <div
                          className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                            isCustomer
                              ? "bg-[#172033] text-white"
                              : "bg-slate-100 text-slate-800"
                          }`}
                        >
                          <div className="mb-1 flex items-center gap-2">
                            <UserRound className="h-3.5 w-3.5" />

                            <span className="text-[11px] font-extrabold uppercase tracking-wide">
                              {isCustomer
                                ? "You"
                                : "MotoPartNG"}
                            </span>
                          </div>

                          <p className="whitespace-pre-wrap text-sm leading-relaxed">
                            {item.message}
                          </p>

                          <p
                            className={`mt-2 text-[10px] ${
                              isCustomer
                                ? "text-slate-300"
                                : "text-slate-400"
                            }`}
                          >
                            {formatDate(
                              item.createdAt,
                            )}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Message Composer */}
              <div className="border-t border-slate-100 px-5 py-5 sm:px-6">
                <form
                  onSubmit={handleSendMessage}
                  className="flex flex-col gap-3 sm:flex-row"
                >
                  <input
                    value={message}
                    onChange={(event) =>
                      setMessage(
                        event.target.value,
                      )
                    }
                    placeholder="Write a message..."
                    className="h-11 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition focus:border-[#d2834b] focus:ring-2 focus:ring-[#d2834b]/10"
                  />

                  <button
                    type="submit"
                    disabled={
                      isSendingMessage ||
                      !message.trim()
                    }
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#172033] px-5 text-sm font-bold text-white transition hover:bg-[#24304a] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isSendingMessage ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}

                    Send
                  </button>
                </form>
              </div>
            </section>
          </div>

          {/* ==================================================
              RIGHT SIDEBAR
          ================================================== */}

          <aside className="space-y-6">
            {/* ==================================================
                ORDER STATUS
            ================================================== */}

            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-5">
                <h2 className="text-base font-extrabold text-slate-900">
                  Order Status
                </h2>
              </div>

              <div className="px-5 py-5">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-full bg-orange-50 text-[#d2834b]">
                    <Clock3 className="h-4 w-4" />
                  </div>

                  <div>
                    <p className="text-sm font-extrabold text-slate-900">
                      {formatStatus(
                        order.status,
                      )}
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      Last updated{" "}
                      {formatDate(
                        order.updatedAt,
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* ==================================================
                PAYMENT
            ================================================== */}

            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-5">
                <h2 className="text-base font-extrabold text-slate-900">
                  Payment
                </h2>
              </div>

              <div className="space-y-4 px-5 py-5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                    Payment Status
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {formatStatus(
                      order.paymentStatus,
                    )}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                    Payment Method
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {formatStatus(
                      order.paymentMethod,
                    )}
                  </p>
                </div>
              </div>
            </section>

            {/* ==================================================
                DELIVERY
            ================================================== */}

            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-5">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-slate-500" />

                  <h2 className="text-base font-extrabold text-slate-900">
                    Delivery
                  </h2>
                </div>
              </div>

              <div className="px-5 py-5">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                  Delivery Status
                </p>

                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {formatStatus(
                    order.deliveryStatus,
                  )}
                </p>
              </div>
            </section>

            {/* ==================================================
                APPROVAL / CONFIRMATION
            ================================================== */}

            {order.status === "APPROVED" && (
              <section className="rounded-2xl border border-blue-100 bg-blue-50 shadow-sm">
                <div className="p-5">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />

                    <div>
                      <h2 className="text-sm font-extrabold text-blue-900">
                        Order Approved
                      </h2>

                      <p className="mt-1 text-xs leading-relaxed text-blue-800">
                        Your Special Order has been
                        approved. Confirm it when you
                        are ready to proceed.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={
                      handleOpenConfirmDialog
                    }
                    disabled={isConfirming}
                    className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#172033] px-4 text-sm font-bold text-white transition hover:bg-[#24304a] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-4 w-4" />

                    Confirm Order
                  </button>
                </div>
              </section>
            )}

            {/* ==================================================
                STATUS HISTORY
            ================================================== */}

            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-5">
                <h2 className="text-base font-extrabold text-slate-900">
                  Status History
                </h2>
              </div>

              <div className="px-5 py-5">
                {statusHistory.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No status history available.
                  </p>
                ) : (
                  <div className="relative space-y-5">
                    {statusHistory.map(
                      (history, index) => (
                        <div
                          key={history.id}
                          className="relative flex gap-3"
                        >
                          {index <
                            statusHistory.length -
                              1 && (
                            <div className="absolute left-[7px] top-5 h-[calc(100%+12px)] w-px bg-slate-200" />
                          )}

                          <div className="relative z-10 mt-0.5 h-4 w-4 shrink-0 rounded-full border-2 border-[#d2834b] bg-white" />

                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-slate-800">
                              {formatStatus(
                                history.toStatus,
                              )}
                            </p>

                            {history.comment && (
                              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                                {history.comment}
                              </p>
                            )}

                            <p className="mt-1 text-[10px] text-slate-400">
                              {formatDate(
                                history.createdAt,
                              )}
                            </p>
                          </div>
                        </div>
                      ),
                    )}
                  </div>
                )}
              </div>
            </section>
          </aside>
        </div>
      </main>

      {/* ======================================================
          CONFIRM SPECIAL ORDER MODAL
      ====================================================== */}

      {showConfirmDialog && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 px-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-special-order-title"
            className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            {/* Modal Header */}

            <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-5">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#d2834b]">
                  Special Order
                </p>

                <h2
                  id="confirm-special-order-title"
                  className="mt-1 text-lg font-extrabold text-slate-900"
                >
                  Confirm Order
                </h2>
              </div>

              <button
                type="button"
                onClick={
                  handleCloseConfirmDialog
                }
                disabled={isConfirming}
                aria-label="Close confirmation dialog"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}

            <div className="px-6 py-6">
              <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />

                  <div>
                    <p className="text-sm font-extrabold text-blue-900">
                      Your order has been approved
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-blue-800">
                      Please select how you would
                      like to pay for this Special
                      Order before confirming it.
                    </p>
                  </div>
                </div>
              </div>

              {/* Payment Method */}

              <div className="mt-6">
                <p className="text-sm font-extrabold text-slate-900">
                  Payment Method
                </p>

                <div className="mt-3 space-y-3">
                  {/* Pay on Delivery */}

                  <button
                    type="button"
                    onClick={() =>
                      setPaymentMethod(
                        PAYMENT_METHOD_PAY_ON_DELIVERY,
                      )
                    }
                    disabled={isConfirming}
                    className={`w-full rounded-xl border p-4 text-left transition ${
                      paymentMethod ===
                      PAYMENT_METHOD_PAY_ON_DELIVERY
                        ? "border-[#d2834b] bg-orange-50 ring-2 ring-[#d2834b]/10"
                        : "border-slate-200 bg-white hover:bg-slate-50"
                    } disabled:cursor-not-allowed disabled:opacity-70`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`mt-0.5 flex h-5 w-5 items-center justify-center rounded-full border ${
                          paymentMethod ===
                          PAYMENT_METHOD_PAY_ON_DELIVERY
                            ? "border-[#d2834b]"
                            : "border-slate-300"
                        }`}
                      >
                        {paymentMethod ===
                          PAYMENT_METHOD_PAY_ON_DELIVERY && (
                          <div className="h-2.5 w-2.5 rounded-full bg-[#d2834b]" />
                        )}
                      </div>

                      <div>
                        <p className="text-sm font-extrabold text-slate-900">
                          Pay on Delivery
                        </p>

                        <p className="mt-1 text-xs leading-relaxed text-slate-500">
                          Pay when your Special Order
                          is delivered.
                        </p>
                      </div>
                    </div>
                  </button>

                  {/* Pay Immediately */}

                  <button
                    type="button"
                    onClick={() =>
                      setPaymentMethod(
                        PAYMENT_METHOD_PAY_IMMEDIATELY,
                      )
                    }
                    disabled={isConfirming}
                    className={`w-full rounded-xl border p-4 text-left transition ${
                      paymentMethod ===
                      PAYMENT_METHOD_PAY_IMMEDIATELY
                        ? "border-[#d2834b] bg-orange-50 ring-2 ring-[#d2834b]/10"
                        : "border-slate-200 bg-white hover:bg-slate-50"
                    } disabled:cursor-not-allowed disabled:opacity-70`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`mt-0.5 flex h-5 w-5 items-center justify-center rounded-full border ${
                          paymentMethod ===
                          PAYMENT_METHOD_PAY_IMMEDIATELY
                            ? "border-[#d2834b]"
                            : "border-slate-300"
                        }`}
                      >
                        {paymentMethod ===
                          PAYMENT_METHOD_PAY_IMMEDIATELY && (
                          <div className="h-2.5 w-2.5 rounded-full bg-[#d2834b]" />
                        )}
                      </div>

                      <div>
                        <p className="text-sm font-extrabold text-slate-900">
                          Pay Immediately
                        </p>

                        <p className="mt-1 text-xs leading-relaxed text-slate-500">
                          Pay now using the available
                          online payment option.
                        </p>
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Order Summary */}

              <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                      Order
                    </p>

                    <p className="mt-1 text-sm font-extrabold text-slate-800">
                      {order.referenceNumber}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                      Status
                    </p>

                    <p className="mt-1 text-sm font-extrabold text-blue-700">
                      Approved
                    </p>
                  </div>
                </div>

                <div className="mt-3 border-t border-slate-200 pt-3">
                  <p className="text-xs text-slate-500">
                    Part
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {order.partName}
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Footer */}

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50 px-6 py-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={
                  handleCloseConfirmDialog
                }
                disabled={isConfirming}
                className="min-h-11 rounded-xl border border-slate-200 bg-white px-5 text-sm font-bold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmOrder}
                disabled={
                  isConfirming ||
                  !paymentMethod
                }
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#172033] px-5 text-sm font-bold text-white transition hover:bg-[#24304a] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isConfirming ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Confirming...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Confirm Order
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}


