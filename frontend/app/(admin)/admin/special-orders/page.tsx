"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Clock3,
  Eye,
  Info,
  Loader2,
  Package,
  RefreshCw,
  Search,
} from "lucide-react";

import { adminSpecialOrderApiClient } from "@/lib/api/admin-special-order-client";

type SpecialOrderStatus =
  | "PENDING"
  | "INFORMATION_REQUIRED"
  | "APPROVED"
  | "CONFIRMED"
  | "DECLINED"
  | "CANCELLED"
  | "COMPLETED"
  | string;

interface SpecialOrder {
  id: string;
  referenceNumber: string;

  partName: string;
  partNumber?: string | null;
  partDescription?: string | null;
  quantity: number;

  vehicleName?: string | null;
  vehicleMake?: string | null;
  vehicleModel?: string | null;
  vehicleYear?: number | null;
  chassisNumber?: string | null;

  faultDescription?: string | null;
  additionalInformation?: string | null;

  status: SpecialOrderStatus;

  paymentStatus?: string | null;
  paymentMethod?: string | null;
  deliveryStatus?: string | null;

  createdAt: string;
  updatedAt?: string | null;
  approvedAt?: string | null;
  confirmedAt?: string | null;

  customer?: {
    id?: string;
    firstName?: string | null;
    otherNames?: string | null;
    lastName?: string | null;
    email?: string | null;
    phone?: string | null;
  } | null;

  user?: {
    id?: string;
    firstName?: string | null;
    otherNames?: string | null;
    lastName?: string | null;
    email?: string | null;
    phone?: string | null;
  } | null;
}

interface Summary {
  total?: number;
  pending?: number;
  informationRequired?: number;
  approved?: number;
  confirmed?: number;
  declined?: number;
  completed?: number;
  cancelled?: number;
  [key: string]: number | undefined;
}


const statusStyles: Record<string, string> = {
  PENDING:
    "border-amber-200 bg-amber-50 text-amber-700",

  INFORMATION_REQUIRED:
    "border-orange-200 bg-orange-50 text-orange-700",

  APPROVED:
    "border-blue-200 bg-blue-50 text-blue-700",

  CONFIRMED:
    "border-indigo-200 bg-indigo-50 text-indigo-700",

  DECLINED:
    "border-red-200 bg-red-50 text-red-700",

  CANCELLED:
    "border-slate-200 bg-slate-100 text-slate-600",

  COMPLETED:
    "border-emerald-200 bg-emerald-50 text-emerald-700",
};

function formatStatus(status?: string | null) {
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

function formatDate(value?: string | null) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getCustomer(order: SpecialOrder) {
  return order.customer || order.user || null;
}

function getCustomerName(order: SpecialOrder) {
  const customer = getCustomer(order);

  if (!customer) {
    return "Customer";
  }

  return [
    customer.firstName,
    customer.otherNames,
    customer.lastName,
  ]
    .filter(Boolean)
    .join(" ") || "Customer";
}

function getErrorMessage(error: any) {
  const message = error?.response?.data?.message;

  if (Array.isArray(message)) {
    return message.join(", ");
  }

  return (
    message ||
    error?.message ||
    "Unable to complete the requested action."
  );
}

function extractArray<T>(data: any): T[] {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  if (Array.isArray(data?.items)) {
    return data.items;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  return [];
}

function StatusSummaryItem({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: string;
}) {
  return (
    <div className="flex min-w-fit items-center px-4 py-3 sm:px-5">
      <span className="text-sm font-bold text-slate-600">
        {label}
      </span>

      <span
        className={`ml-2 inline-flex min-w-7 items-center justify-center rounded-full px-2 py-0.5 text-xs font-black ${tone}`}
      >
        {value}
      </span>

    </div>
  );
}

export default function AdminSpecialOrdersPage() {
  const [orders, setOrders] = useState<SpecialOrder[]>([]);
  const [summary, setSummary] = useState<Summary>({});

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState("ALL");


  const loadData = async (
    showFullLoader = true,
  ) => {
    try {
      if (showFullLoader) {
        setIsLoading(true);
      } else {
        setIsRefreshing(true);
      }

      setErrorMessage("");

      const [ordersResponse, summaryResponse] =
        await Promise.all([
          adminSpecialOrderApiClient.get("/admin/special-orders"),
          adminSpecialOrderApiClient.get(
            "/admin/special-orders/summary",
          ),
        ]);

      setOrders(
        extractArray<SpecialOrder>(
          ordersResponse.data,
        ),
      );

      setSummary(
        summaryResponse.data?.data ||
          summaryResponse.data ||
          {},
      );
    } catch (error: any) {
      console.error(
        "Unable to load admin Special Orders:",
        error,
      );

      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesStatus =
        statusFilter === "ALL" ||
        order.status === statusFilter;

      if (!matchesStatus) {
        return false;
      }

      if (!query) {
        return true;
      }

      const customer = getCustomer(order);

      const searchable = [
        order.referenceNumber,
        order.partName,
        order.partNumber,
        order.vehicleName,
        order.vehicleMake,
        order.vehicleModel,
        customer?.firstName,
        customer?.otherNames,
        customer?.lastName,
        customer?.email,
        customer?.phone,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchable.includes(query);
    });
  }, [orders, search, statusFilter]);

  const pendingCount =
    Number(
      summary.pending ??
        summary.PENDING ??
        orders.filter(
          (order) => order.status === "PENDING",
        ).length,
    ) || 0;

  const informationCount =
    Number(
      summary.informationRequired ??
        summary.INFORMATION_REQUIRED ??
        orders.filter(
          (order) =>
            order.status ===
            "INFORMATION_REQUIRED",
        ).length,
    ) || 0;

  const approvedCount =
    Number(
      summary.approved ??
        summary.APPROVED ??
        orders.filter(
          (order) => order.status === "APPROVED",
        ).length,
    ) || 0;

  const confirmedCount =
    Number(
      summary.confirmed ??
        summary.CONFIRMED ??
        orders.filter(
          (order) => order.status === "CONFIRMED",
        ).length,
    ) || 0;

  const completedCount =
    Number(
      summary.completed ??
        summary.COMPLETED ??
        orders.filter(
          (order) => order.status === "COMPLETED",
        ).length,
    ) || 0;

  const declinedCount =
    Number(
      summary.declined ??
        summary.DECLINED ??
        orders.filter(
          (order) => order.status === "DECLINED",
        ).length,
    ) || 0;

  const cancelledCount =
    Number(
      summary.cancelled ??
        summary.CANCELLED ??
        orders.filter(
          (order) => order.status === "CANCELLED",
        ).length,
    ) || 0;

  if (isLoading) {
    return (
      <main className="min-h-[600px] bg-slate-50">
        <div className="flex min-h-[600px] items-center justify-center">
          <div className="flex items-center gap-3 text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span className="text-sm font-semibold">
              Loading Special Orders...
            </span>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
        {/* HEADER */}
        <section className="mb-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#d2834b]">
                Super Admin
              </p>

              <h1 className="mt-2 text-3xl font-black text-slate-900">
                Special Orders
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                Review customer Special Orders,
                manage approval decisions and monitor
                the order lifecycle.
              </p>
            </div>

            <button
              type="button"
              onClick={() => loadData(false)}
              disabled={isRefreshing}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${
                  isRefreshing
                    ? "animate-spin"
                    : ""
                }`}
              />
              Refresh
            </button>
          </div>
        </section>

        {/* ERROR */}
        {errorMessage && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

            <div className="flex-1">
              <p className="font-bold">
                Unable to load Special Orders
              </p>

              <p className="mt-1">
                {errorMessage}
              </p>
            </div>

            <button
              type="button"
              onClick={() => loadData()}
              className="font-bold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* SUMMARY */}
        <section className="mb-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex min-w-max items-center divide-x divide-slate-100">
            <StatusSummaryItem
              label="Pending"
              value={pendingCount}
              tone="bg-amber-50 text-amber-700"
            />

            <StatusSummaryItem
              label="Information Required"
              value={informationCount}
              tone="bg-orange-50 text-orange-700"
            />

            <StatusSummaryItem
              label="Approved"
              value={approvedCount}
              tone="bg-blue-50 text-blue-700"
            />

            <StatusSummaryItem
              label="Confirmed"
              value={confirmedCount}
              tone="bg-indigo-50 text-indigo-700"
            />

            <StatusSummaryItem
              label="Declined"
              value={declinedCount}
              tone="bg-red-50 text-red-700"
            />

            <StatusSummaryItem
              label="Cancelled"
              value={cancelledCount}
              tone="bg-slate-100 text-slate-600"
            />

            <StatusSummaryItem
              label="Completed"
              value={completedCount}
              tone="bg-emerald-50 text-emerald-700"
            />
          </div>
        </section>

        {/* FILTERS */}
        <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <input
                type="text"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search reference, customer, part or vehicle..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm outline-none transition focus:border-[#d2834b] focus:bg-white focus:ring-2 focus:ring-[#d2834b]/10"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-700 outline-none focus:border-[#d2834b]"
            >
              <option value="ALL">
                All statuses
              </option>
              <option value="PENDING">
                Pending
              </option>
              <option value="INFORMATION_REQUIRED">
                Information Required
              </option>
              <option value="APPROVED">
                Approved
              </option>
              <option value="CONFIRMED">
                Confirmed
              </option>
              <option value="DECLINED">
                Declined
              </option>
              <option value="CANCELLED">
                Cancelled
              </option>
              <option value="COMPLETED">
                Completed
              </option>
            </select>
          </div>
        </section>

        {/* TABLE */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Special Order Queue
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                {filteredOrders.length} order
                {filteredOrders.length === 1
                  ? ""
                  : "s"} displayed
              </p>
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center px-6 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
                <Package className="h-6 w-6 text-slate-400" />
              </div>

              <h3 className="mt-4 text-base font-extrabold text-slate-900">
                No Special Orders found
              </h3>

              <p className="mt-1 max-w-md text-sm text-slate-500">
                Try changing the search term or
                status filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-[1050px] w-full">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-left">
                    <th className="px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-slate-400">
                      Reference
                    </th>

                    <th className="px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-slate-400">
                      Customer
                    </th>

                    <th className="px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-slate-400">
                      Part
                    </th>

                    <th className="px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-slate-400">
                      Vehicle
                    </th>

                    <th className="px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-slate-400">
                      Status
                    </th>

                    <th className="px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-slate-400">
                      Submitted
                    </th>

                    <th className="px-5 py-3 text-right text-xs font-extrabold uppercase tracking-wider text-slate-400">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredOrders.map((order) => {
                    const customer =
                      getCustomer(order);

                    return (
                      <tr
                        key={order.id}
                        className="transition hover:bg-slate-50/70"
                      >
                        <td className="px-5 py-4">
                          <div>
                            <p className="font-extrabold text-slate-900">
                              {order.referenceNumber}
                            </p>

                            <p className="mt-1 font-mono text-[11px] text-slate-400">
                              {order.id}
                            </p>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-sm font-bold text-slate-800">
                            {getCustomerName(order)}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {customer?.email || "—"}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-sm font-bold text-slate-800">
                            {order.partName}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            Qty: {order.quantity}
                            {order.partNumber
                              ? ` · ${order.partNumber}`
                              : ""}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-sm font-semibold text-slate-700">
                            {[
                              order.vehicleMake,
                              order.vehicleModel,
                            ]
                              .filter(Boolean)
                              .join(" ") ||
                              order.vehicleName ||
                              "—"}
                          </p>

                          {order.vehicleYear && (
                            <p className="mt-1 text-xs text-slate-500">
                              {order.vehicleYear}
                            </p>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full border px-3 py-1 text-xs font-extrabold ${
                              statusStyles[
                                order.status
                              ] ||
                              "border-slate-200 bg-slate-100 text-slate-600"
                            }`}
                          >
                            {formatStatus(
                              order.status,
                            )}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-xs text-slate-500">
                          {formatDate(
                            order.createdAt,
                          )}
                        </td>

                        <td className="px-5 py-4 text-right">
                          <a
                            href={`/admin/special-orders/${order.id}`}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

    </main>
  );
}