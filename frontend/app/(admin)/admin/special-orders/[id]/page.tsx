"use client";

import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock3,
  FileText,
  Mail,
  MessageSquare,
  Package,
  Phone,
  ShieldCheck,
  User,
  XCircle,
  Car,
  CalendarDays,
  Hash,
  CreditCard,
  Truck,
  ExternalLink,
  Loader2,
  Send,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { adminSpecialOrderApiClient } from "@/lib/api/admin-special-order-client";

type Status =
  | "PENDING"
  | "INFORMATION_REQUIRED"
  | "APPROVED"
  | "DECLINED"
  | "CONFIRMED"
  | "CANCELLED"
  | "COMPLETED"
  | string;

type PaymentStatus =
  | "NOT_REQUIRED"
  | "PENDING"
  | "PAY_ON_DELIVERY"
  | "PROCESSING"
  | "PAID"
  | "FAILED"
  | "REFUNDED"
  | string;

interface SpecialOrder {
  id: string;
  reference?: string;
  orderNumber?: string;

  status?: Status;

  createdAt?: string;
  updatedAt?: string;
  approvedAt?: string;
  confirmedAt?: string;

  partName?: string;
  partNumber?: string;
  oemNumber?: string;
  description?: string;
  partDescription?: string;
  quantity?: number;

  vehicleMake?: string;
  vehicleModel?: string;
  vehicleYear?: string | number;
  vehicle?: string;
  chassisNumber?: string;
  vin?: string;

  faultDescription?: string;
  additionalInformation?: string;

  paymentStatus?: PaymentStatus;
  paymentMethod?: string;

  deliveryStatus?: string;

  customer?: Record<string, unknown>;
  user?: Record<string, unknown>;

  attachments?: Array<Record<string, unknown>>;
  messages?: Array<Record<string, unknown>>;
  statusHistory?: Array<Record<string, unknown>>;

  [key: string]: unknown;
}

type ActionType =
  | "approve"
  | "decline"
  | "request-information"
  | null;

function unwrap<T = unknown>(response: unknown): T {
  const payload = response as { data?: unknown };

  if (
    payload &&
    typeof payload === "object" &&
    "data" in payload &&
    payload.data !== undefined
  ) {
    return payload.data as T;
  }

  return response as T;
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object"
    ? (value as Record<string, unknown>)
    : {};
}

function stringValue(...values: unknown[]): string {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) {
      return value;
    }

    if (typeof value === "number") {
      return String(value);
    }
  }

  return "";
}

function getCustomer(order: SpecialOrder) {
  const raw =
    order.customer ??
    order.user ??
    asRecord(order["buyer"]);

  const customer = asRecord(raw);

  const firstName = stringValue(
    customer.firstName,
    customer.first_name,
  );

  const otherNames = stringValue(
    customer.otherNames,
    customer.other_names,
  );

  const lastName = stringValue(
    customer.lastName,
    customer.last_name,
  );

  const fullName =
    stringValue(
      customer.name,
      customer.fullName,
      customer.full_name,
    ) ||
    [firstName, otherNames, lastName]
      .filter(Boolean)
      .join(" ");

  return {
    name: fullName || "Customer",
    email: stringValue(customer.email),
    phone: stringValue(customer.phone, customer.phoneNumber),
    id: stringValue(customer.id),
  };
}

function formatDate(value?: string) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function formatDateOnly(value?: string) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function humanize(value?: string) {
  if (!value) return "—";

  return value
    .replace(/_/g, " ")
    .replace(/-/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function statusClasses(status?: string) {
  switch (status) {
    case "APPROVED":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";

    case "DECLINED":
      return "bg-red-50 text-red-700 border-red-200";

    case "CONFIRMED":
      return "bg-blue-50 text-blue-700 border-blue-200";

    case "INFORMATION_REQUIRED":
      return "bg-amber-50 text-amber-700 border-amber-200";

    case "COMPLETED":
      return "bg-purple-50 text-purple-700 border-purple-200";

    case "CANCELLED":
      return "bg-slate-100 text-slate-600 border-slate-200";

    default:
      return "bg-orange-50 text-orange-700 border-orange-200";
  }
}

function statusIcon(status?: string) {
  switch (status) {
    case "APPROVED":
      return <CheckCircle2 size={16} />;

    case "DECLINED":
      return <XCircle size={16} />;

    case "INFORMATION_REQUIRED":
      return <AlertCircle size={16} />;

    case "CONFIRMED":
      return <ShieldCheck size={16} />;

    default:
      return <Clock3 size={16} />;
  }
}

function pickArray(
  order: SpecialOrder,
  ...keys: string[]
): Array<Record<string, unknown>> {
  for (const key of keys) {
    const value = order[key];

    if (Array.isArray(value)) {
      return value as Array<Record<string, unknown>>;
    }
  }

  return [];
}

export default function AdminSpecialOrderDetailPage() {
  const params = useParams();
  const router = useRouter();

  const orderId = Array.isArray(params?.id)
    ? params.id[0]
    : String(params?.id ?? "");

  const [order, setOrder] = useState<SpecialOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");

  const [actionType, setActionType] =
    useState<ActionType>(null);

  const [comment, setComment] = useState("");
  const [message, setMessage] = useState("");

  const loadOrder = useCallback(async () => {
    if (!orderId) return;

    try {
      setLoading(true);
      setError("");

      const response = await adminSpecialOrderApiClient.get(
        `/admin/special-orders/${orderId}`,
      );

      const data = unwrap<SpecialOrder>(response);

      setOrder(data);
    } catch (err: any) {
      console.error(
        "Failed to load special order:",
        err?.response?.data || err?.message,
      );

      setError(
        err?.response?.data?.message ||
          "Unable to load this Special Order.",
      );
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const customer = useMemo(
    () => (order ? getCustomer(order) : null),
    [order],
  );

  const attachments = useMemo(
    () =>
      order
        ? pickArray(
            order,
            "attachments",
            "specialOrderAttachments",
          )
        : [],
    [order],
  );

  const messages = useMemo(
    () =>
      order
        ? pickArray(
            order,
            "messages",
            "specialOrderMessages",
          )
        : [],
    [order],
  );

  const statusHistory = useMemo(
    () =>
      order
        ? pickArray(
            order,
            "statusHistory",
            "specialOrderStatusHistory",
            "history",
          )
        : [],
    [order],
  );

  async function performAction() {
    if (!order || !actionType) return;

    try {
      setActionLoading(true);
      setMessage("");

      const endpoint = `/admin/special-orders/${order.id}/${actionType}`;

      const trimmedComment = comment.trim();

      const body =
        actionType === "decline"
          ? { reason: trimmedComment }
          : actionType === "request-information"
            ? { message: trimmedComment }
            : undefined;

      const response = await adminSpecialOrderApiClient.patch(
        endpoint,
        body,
      );

      const updated = unwrap<SpecialOrder>(response);

      if (updated && typeof updated === "object") {
        setOrder(updated);
      } else {
        await loadOrder();
      }

      setActionType(null);
      setComment("");

      if (actionType === "approve") {
        setMessage("Special Order approved successfully.");
      } else if (actionType === "decline") {
        setMessage("Special Order declined.");
      } else {
        setMessage(
          "Information request sent to the customer.",
        );
      }
    } catch (err: any) {
      console.error(
        "Special Order action failed:",
        err?.response?.data || err?.message,
      );

      setMessage(
        err?.response?.data?.message ||
          "The requested action could not be completed.",
      );
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-[70vh] bg-slate-50 p-6">
        <div className="mx-auto max-w-7xl">
          <div className="flex min-h-[60vh] items-center justify-center">
            <div className="flex items-center gap-3 text-slate-500">
              <Loader2
                size={22}
                className="animate-spin"
              />
              Loading Special Order...
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-[70vh] bg-slate-50 p-6">
        <div className="mx-auto max-w-4xl">
          <button
            type="button"
            onClick={() =>
              router.push("/admin/special-orders")
            }
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft size={16} />
            Back to Special Orders
          </button>

          <div className="rounded-2xl border border-red-200 bg-white p-8 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-red-50 p-3 text-red-600">
                <AlertCircle size={24} />
              </div>

              <div>
                <h1 className="text-lg font-semibold text-slate-900">
                  Unable to load Special Order
                </h1>

                <p className="mt-1 text-sm text-slate-600">
                  {error || "The requested order was not found."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const status = String(order.status || "PENDING");

  const reference =
    stringValue(
      order.reference,
      order.orderNumber,
      order["specialOrderNumber"],
    ) || order.id;

  const partName =
    stringValue(
      order.partName,
      order["part"],
      order["part_name"],
    ) || "Special Part Request";

  const partNumber =
    stringValue(
      order.partNumber,
      order.oemNumber,
      order["oem"],
      order["partNumberOem"],
    );

  const vehicleMake = stringValue(
    order.vehicleMake,
    asRecord(order.vehicle).make,
  );

  const vehicleModel = stringValue(
    order.vehicleModel,
    asRecord(order.vehicle).model,
  );

  const vehicleYear = stringValue(
    order.vehicleYear,
    asRecord(order.vehicle).year,
  );

  const chassisNumber =
    stringValue(
      order.chassisNumber,
      order.vin,
      order["chassis"],
    );

  const description =
    stringValue(
      order.partDescription,
      order.description,
      order["part_description"],
    );

  const faultDescription =
    stringValue(
      order.faultDescription,
      order["fault_description"],
    );

  const additionalInformation =
    stringValue(
      order.additionalInformation,
      order["additional_information"],
    );

  const canApprove =
    status === "PENDING" ||
    status === "INFORMATION_REQUIRED";

  const canDecline =
    status === "PENDING" ||
    status === "INFORMATION_REQUIRED";

  const canRequestInformation =
    status === "PENDING";

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <button
            type="button"
            onClick={() =>
              router.push("/admin/special-orders")
            }
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-slate-900"
          >
            <ArrowLeft size={16} />
            Back to Special Orders
          </button>

          <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                <Package size={24} />
              </div>

              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-orange-600">
                  Special Order
                </div>

                <h1 className="mt-1 text-2xl font-bold text-slate-900">
                  {reference}
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                  Submitted{" "}
                  {formatDate(
                    stringValue(
                      order.createdAt,
                      order["submittedAt"],
                    ),
                  )}
                </p>
              </div>
            </div>

            <div
              className={`inline-flex w-fit items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${statusClasses(
                status,
              )}`}
            >
              {statusIcon(status)}
              {humanize(status)}
            </div>
          </div>
        </div>

        {/* Action message */}
        {message && (
          <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            {message}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* Main column */}
          <div className="space-y-6">
            {/* Order overview */}
            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-6 py-5">
                <h2 className="font-semibold text-slate-900">
                  Order Information
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Details submitted by the customer.
                </p>
              </div>

              <div className="grid gap-x-8 gap-y-6 p-6 sm:grid-cols-2">
                <InfoItem
                  icon={<Package size={17} />}
                  label="Part Name"
                  value={partName}
                />

                <InfoItem
                  icon={<Hash size={17} />}
                  label="Part Number / OEM"
                  value={partNumber || "Not provided"}
                />

                <InfoItem
                  icon={<Package size={17} />}
                  label="Quantity"
                  value={String(order.quantity ?? "—")}
                />

                <InfoItem
                  icon={<Car size={17} />}
                  label="Vehicle"
                  value={
                    [vehicleMake, vehicleModel, vehicleYear]
                      .filter(Boolean)
                      .join(" ") || "Not provided"
                  }
                />

                <InfoItem
                  icon={<Hash size={17} />}
                  label="Chassis / VIN"
                  value={chassisNumber || "Not provided"}
                />

                <InfoItem
                  icon={<CalendarDays size={17} />}
                  label="Vehicle Year"
                  value={vehicleYear || "Not provided"}
                />

                <div className="sm:col-span-2">
                  <InfoBlock
                    label="Part Description"
                    value={description || "No description provided."}
                  />
                </div>

                <div className="sm:col-span-2">
                  <InfoBlock
                    label="Fault Description"
                    value={
                      faultDescription ||
                      "No fault description provided."
                    }
                  />
                </div>

                <div className="sm:col-span-2">
                  <InfoBlock
                    label="Additional Information"
                    value={
                      additionalInformation ||
                      "No additional information provided."
                    }
                  />
                </div>
              </div>
            </section>

            {/* Customer */}
            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-6 py-5">
                <div className="flex items-center gap-2">
                  <User
                    size={18}
                    className="text-orange-600"
                  />

                  <h2 className="font-semibold text-slate-900">
                    Customer
                  </h2>
                </div>
              </div>

              <div className="grid gap-6 p-6 sm:grid-cols-2">
                <InfoItem
                  icon={<User size={17} />}
                  label="Name"
                  value={customer?.name || "Customer"}
                />

                <InfoItem
                  icon={<Hash size={17} />}
                  label="Customer ID"
                  value={customer?.id || "—"}
                />

                <InfoItem
                  icon={<Mail size={17} />}
                  label="Email"
                  value={customer?.email || "Not provided"}
                />

                <InfoItem
                  icon={<Phone size={17} />}
                  label="Phone"
                  value={customer?.phone || "Not provided"}
                />
              </div>
            </section>

            {/* Attachments */}
            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-6 py-5">
                <div className="flex items-center gap-2">
                  <FileText
                    size={18}
                    className="text-orange-600"
                  />

                  <h2 className="font-semibold text-slate-900">
                    Attachments
                  </h2>
                </div>
              </div>

              <div className="p-6">
                {attachments.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No attachments were supplied.
                  </p>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {attachments.map((attachment, index) => {
                      const url = stringValue(
                        attachment.url,
                        attachment.publicUrl,
                        attachment.fileUrl,
                      );

                      const name =
                        stringValue(
                          attachment.fileName,
                          attachment.name,
                        ) ||
                        `Attachment ${index + 1}`;

                      return (
                        <div
                          key={
                            stringValue(
                              attachment.id,
                            ) || String(index)
                          }
                          className="flex items-center justify-between rounded-xl border border-slate-200 p-4"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="rounded-lg bg-slate-100 p-2 text-slate-600">
                              <FileText size={18} />
                            </div>

                            <span className="truncate text-sm font-medium text-slate-800">
                              {name}
                            </span>
                          </div>

                          {url && (
                            <a
                              href={url}
                              target="_blank"
                              rel="noreferrer"
                              className="ml-3 inline-flex items-center gap-1 text-sm font-semibold text-orange-600 hover:text-orange-700"
                            >
                              View
                              <ExternalLink size={14} />
                            </a>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

            {/* Messages */}
            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-6 py-5">
                <div className="flex items-center gap-2">
                  <MessageSquare
                    size={18}
                    className="text-orange-600"
                  />

                  <div>
                    <h2 className="font-semibold text-slate-900">
                      Messages
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Communication regarding this order.
                    </p>
                  </div>
                </div>
              </div>

              <div className="max-h-[520px] space-y-3 overflow-y-auto p-6">
                {messages.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No messages yet.
                  </p>
                ) : (
                  messages.map((item, index) => {
                    const sender = asRecord(
                      item.sender ??
                        item.user ??
                        item.author,
                    );

                    const senderName =
                      stringValue(
                        item.senderName,
                        sender.name,
                        sender.firstName,
                      ) || "User";

                    const text =
                      stringValue(
                        item.message,
                        item.content,
                        item.body,
                      ) || "Message";

                    const createdAt = stringValue(
                      item.createdAt,
                      item.sentAt,
                    );

                    const isAdmin =
                      String(
                        item.senderRole ??
                          sender.role ??
                          "",
                      ).toUpperCase() ===
                      "SUPERADMIN";

                    return (
                      <div
                        key={
                          stringValue(item.id) ||
                          String(index)
                        }
                        className={`flex ${
                          isAdmin
                            ? "justify-start"
                            : "justify-end"
                        }`}
                      >
                        <div
                          className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                            isAdmin
                              ? "bg-slate-100 text-slate-800"
                              : "bg-slate-900 text-white"
                          }`}
                        >
                          <div className="mb-1 text-xs font-semibold opacity-70">
                            {senderName}
                          </div>

                          <p className="whitespace-pre-wrap text-sm">
                            {text}
                          </p>

                          {createdAt && (
                            <div className="mt-2 text-[11px] opacity-60">
                              {formatDate(createdAt)}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>

            {/* Status history */}
            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-6 py-5">
                <div className="flex items-center gap-2">
                  <Clock3
                    size={18}
                    className="text-orange-600"
                  />

                  <h2 className="font-semibold text-slate-900">
                    Status History
                  </h2>
                </div>
              </div>

              <div className="p-6">
                {statusHistory.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No status history available.
                  </p>
                ) : (
                  <div className="space-y-5">
                    {statusHistory.map((item, index) => {
                      const itemStatus = stringValue(
                        item.status,
                        item.toStatus,
                        item.newStatus,
                      );

                      const previousStatus =
                        stringValue(
                          item.previousStatus,
                          item.fromStatus,
                          item.oldStatus,
                        );

                      const changedAt = stringValue(
                        item.createdAt,
                        item.changedAt,
                      );

                      const changedBy = asRecord(
                        item.changedBy ??
                          item.admin ??
                          item.user,
                      );

                      const changedByName =
                        stringValue(
                          item.changedByName,
                          changedBy.name,
                          changedBy.email,
                        ) || "System";

                      return (
                        <div
                          key={
                            stringValue(item.id) ||
                            String(index)
                          }
                          className="relative flex gap-4"
                        >
                          <div className="relative flex flex-col items-center">
                            <div className="z-10 rounded-full bg-orange-50 p-2 text-orange-600">
                              <Clock3 size={15} />
                            </div>

                            {index <
                              statusHistory.length - 1 && (
                              <div className="absolute top-9 h-full w-px bg-slate-200" />
                            )}
                          </div>

                          <div className="pb-3">
                            <div className="font-semibold text-slate-900">
                              {humanize(itemStatus)}
                            </div>

                            {previousStatus && (
                              <div className="mt-1 text-xs text-slate-500">
                                From{" "}
                                {humanize(previousStatus)}
                              </div>
                            )}

                            <div className="mt-1 text-xs text-slate-500">
                              {changedByName}
                              {changedAt
                                ? ` · ${formatDate(
                                    changedAt,
                                  )}`
                                : ""}
                            </div>

                            {stringValue(
                              item.comment,
                              item.note,
                            ) && (
                              <p className="mt-2 text-sm text-slate-600">
                                {stringValue(
                                  item.comment,
                                  item.note,
                                )}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Right column */}
          <aside className="space-y-6">
            {/* Actions */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="font-semibold text-slate-900">
                Admin Actions
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Manage this Special Order.
              </p>

              <div className="mt-5 space-y-3">
                {canApprove && (
                  <button
                    type="button"
                    onClick={() =>
                      setActionType("approve")
                    }
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
                  >
                    <CheckCircle2 size={17} />
                    Approve Order
                  </button>
                )}

                {canRequestInformation && (
                  <button
                    type="button"
                    onClick={() =>
                      setActionType(
                        "request-information",
                      )
                    }
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-700 transition hover:bg-amber-100"
                  >
                    <AlertCircle size={17} />
                    Request Information
                  </button>
                )}

                {canDecline && (
                  <button
                    type="button"
                    onClick={() =>
                      setActionType("decline")
                    }
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                  >
                    <XCircle size={17} />
                    Decline Order
                  </button>
                )}

                {!canApprove &&
                  !canDecline &&
                  !canRequestInformation && (
                    <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                      No administrative actions are available
                      for the current status.
                    </div>
                  )}
              </div>
            </section>

            {/* Order status */}
            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-4">
                <h2 className="font-semibold text-slate-900">
                  Order Status
                </h2>
              </div>

              <div className="space-y-5 p-5">
                <div>
                  <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Current Status
                  </div>

                  <div
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold ${statusClasses(
                      status,
                    )}`}
                  >
                    {statusIcon(status)}
                    {humanize(status)}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Last Updated
                  </div>

                  <div className="mt-1 text-sm text-slate-700">
                    {formatDate(order.updatedAt)}
                  </div>
                </div>

                {order.approvedAt && (
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Approved
                    </div>

                    <div className="mt-1 text-sm text-slate-700">
                      {formatDate(order.approvedAt)}
                    </div>
                  </div>
                )}

                {order.confirmedAt && (
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Confirmed
                    </div>

                    <div className="mt-1 text-sm text-slate-700">
                      {formatDate(order.confirmedAt)}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Payment */}
            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-4">
                <div className="flex items-center gap-2">
                  <CreditCard
                    size={18}
                    className="text-orange-600"
                  />

                  <h2 className="font-semibold text-slate-900">
                    Payment
                  </h2>
                </div>
              </div>

              <div className="space-y-5 p-5">
                <InfoItem
                  label="Payment Status"
                  value={humanize(order.paymentStatus)}
                />

                <InfoItem
                  label="Payment Method"
                  value={humanize(order.paymentMethod)}
                />
              </div>
            </section>

            {/* Delivery */}
            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-4">
                <div className="flex items-center gap-2">
                  <Truck
                    size={18}
                    className="text-orange-600"
                  />

                  <h2 className="font-semibold text-slate-900">
                    Delivery
                  </h2>
                </div>
              </div>

              <div className="p-5">
                <InfoItem
                  label="Delivery Status"
                  value={humanize(order.deliveryStatus)}
                />
              </div>
            </section>
          </aside>
        </div>
      </main>

      {/* Action modal */}
      {actionType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="border-b border-slate-100 px-6 py-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    {actionType === "approve" &&
                      "Confirm Approval"}

                    {actionType === "decline" &&
                      "Confirm Decline"}

                    {actionType ===
                      "request-information" &&
                      "Confirm Information Request"}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    {reference}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!actionLoading) {
                      setActionType(null);
                      setComment("");
                    }
                  }}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <XCircle size={20} />
                </button>
              </div>
            </div>

            <div className="p-6">
              <label className="block">
                <span className="text-sm font-semibold text-slate-800">
                  {actionType === "approve"
                    ? "Admin Note"
                    : actionType === "decline"
                      ? "Reason"
                      : "Information Required"}
                  {actionType !== "approve" && (
                    <span className="text-red-500"> * </span>
                  )}
                </span>

                <textarea
                  value={comment}
                  onChange={(event) =>
                    setComment(event.target.value)
                  }
                  rows={5}
                  placeholder={
                    actionType === "approve"
                      ? "Optional approval note..."
                      : actionType === "decline"
                        ? "Explain why this order is being declined..."
                        : "Tell the customer what information is required..."
                  }
                  className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />
              </label>

              {actionType === "decline" && (
                <div className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                  Declining this order will move it out of the
                  normal approval workflow.
                </div>
              )}

              {actionType ===
                "request-information" && (
                <div className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-700">
                  The order will require additional information
                  from the customer before it can be approved.
                </div>
              )}
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 px-6 py-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => {
                  setActionType(null);
                  setComment("");
                }}
                className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={
                  actionLoading ||
                  (actionType !== "approve" &&
                    !comment.trim())
                }
                onClick={performAction}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 ${
                  actionType === "approve"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : actionType === "decline"
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-amber-600 hover:bg-amber-700"
                }`}
              >
                {actionLoading ? (
                  <>
                    <Loader2
                      size={17}
                      className="animate-spin"
                    />
                    Processing...
                  </>
                ) : (
                  <>
                    {actionType === "approve" && (
                      <CheckCircle2 size={17} />
                    )}

                    {actionType === "decline" && (
                      <XCircle size={17} />
                    )}

                    {actionType ===
                      "request-information" && (
                      <Send size={17} />
                    )}

                    {actionType === "approve" &&
                      "Confirm & Approve"}

                    {actionType === "decline" &&
                      "Confirm & Decline"}

                    {actionType ===
                      "request-information" &&
                      "Confirm Request"}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoItem({
  icon,
  label,
  value,
}: {
  icon?: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
        {icon}
        {label}
      </div>

      <div className="mt-1.5 break-words text-sm font-medium text-slate-800">
        {value}
      </div>
    </div>
  );
}

function InfoBlock({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </div>

      <div className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
        {value}
      </div>
    </div>
  );
}