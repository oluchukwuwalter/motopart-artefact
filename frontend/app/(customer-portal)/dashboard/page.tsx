"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  Bell,
  Car,
  ChevronRight,
  CreditCard,
  FileText,
  Mail,
  Package,
  ShoppingBag,
  Sparkles,
  UserRound,
} from "lucide-react";

import { useAuth } from "@/context/auth-context";
import { specialOrderApiClient } from "@/lib/api/special-order-client";

interface SpecialOrder {
  id: string;
  referenceNumber: string;
  partName: string;
  quantity: number;
  vehicleName: string;
  vehicleMake: string;
  vehicleModel: string;
  vehicleYear: number;
  status: string;
  paymentStatus?: string;
  deliveryStatus?: string;
  createdAt: string;
}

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

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatStatus(status: string) {
  return status
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function CustomerDashboardPage() {
  const router = useRouter();

  const {
    user,
    isAuthenticated,
    isLoading: authLoading,
  } = useAuth();

  const [specialOrders, setSpecialOrders] = useState<
    SpecialOrder[]
  >([]);

  const [isLoadingOrders, setIsLoadingOrders] =
    useState(true);

  const [ordersError, setOrdersError] = useState("");

  /*
   * ============================================================
   * AUTHENTICATION
   * ============================================================
   */

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (!isAuthenticated) {
      router.replace(
        `/signin?returnTo=${encodeURIComponent("/dashboard")}`,
      );
    }
  }, [
    authLoading,
    isAuthenticated,
    router,
  ]);

  /*
   * ============================================================
   * LOAD CUSTOMER SPECIAL ORDERS
   * ============================================================
   */

  useEffect(() => {
    if (authLoading || !isAuthenticated) {
      return;
    }

    const loadSpecialOrders = async () => {
      try {
        setIsLoadingOrders(true);
        setOrdersError("");

        const response =
          await specialOrderApiClient.get<
            SpecialOrder[]
          >("/special-orders/my");

        setSpecialOrders(
          Array.isArray(response.data)
            ? response.data
            : [],
        );
      } catch (error: any) {
        console.error(
          "Unable to load Special Orders:",
          error,
        );

        setOrdersError(
          error.response?.data?.message ||
            "Unable to load your Special Orders.",
        );
      } finally {
        setIsLoadingOrders(false);
      }
    };

    loadSpecialOrders();
  }, [authLoading, isAuthenticated]);

  /*
   * ============================================================
   * CUSTOMER NAME
   * ============================================================
   */

  const firstName =
    user?.firstName ||
    user?.name?.split?.(" ")?.[0] ||
    "Customer";

  /*
   * ============================================================
   * SPECIAL ORDER STATISTICS
   * ============================================================
   */

  const stats = useMemo(() => {
    const pending = specialOrders.filter(
      (order) =>
        order.status === "PENDING" ||
        order.status === "INFORMATION_REQUIRED",
    ).length;

    const approved = specialOrders.filter(
      (order) =>
        order.status === "APPROVED",
    ).length;

    const confirmed = specialOrders.filter(
      (order) =>
        order.status === "CONFIRMED",
    ).length;

    const completed = specialOrders.filter(
      (order) =>
        order.status === "COMPLETED",
    ).length;

    return {
      total: specialOrders.length,
      pending,
      approved,
      confirmed,
      completed,
    };
  }, [specialOrders]);

  const recentOrders = specialOrders.slice(0, 5);

  /*
   * ============================================================
   * AUTHENTICATION LOADING STATE
   * ============================================================
   */

  if (
    authLoading ||
    (!isAuthenticated && !authLoading)
  ) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex items-center gap-3 text-slate-500">
          <div className="w-5 h-5 border-2 border-slate-300 border-t-slate-700 rounded-full animate-spin" />

          <span>
            Loading your dashboard...
          </span>
        </div>
      </main>
    );
  }

  /*
   * ============================================================
   * DASHBOARD
   *
   * Navigation is intentionally NOT rendered here.
   *
   * CustomerPortalSidebar is now the single shared navigation
   * for the entire customer portal.
   * ============================================================
   */

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="min-w-0">

        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-8">

          {/* =====================================================
              PAGE HEADING
          ===================================================== */}

          <div className="mb-8">
            <p className="text-xs uppercase tracking-[0.2em] font-bold text-[#d2834b] mb-2">
              Customer Dashboard
            </p>

            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">

              <div>
                <h1 className="text-3xl md:text-4xl font-black text-slate-900">
                  Welcome back, {firstName}
                </h1>

                <p className="mt-2 text-slate-500">
                  Manage your orders, payments,
                  messages and account from one place.
                </p>
              </div>

              <Link
                href="/special-order"
                className="inline-flex items-center justify-center gap-2 bg-[#d2834b] hover:bg-[#b96d38] text-white px-5 py-3 rounded-xl font-bold transition-colors"
              >
                <Sparkles size={18} />

                Place Special Order
              </Link>
            </div>
          </div>

          {/* =====================================================
              SUMMARY CARDS
          ===================================================== */}

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">

            <SummaryCard
              label="Special Orders"
              value={stats.total}
              icon={<Sparkles size={20} />}
              description="Total submitted"
            />

            <SummaryCard
              label="Awaiting Action"
              value={stats.pending}
              icon={<FileText size={20} />}
              description="Pending or information required"
            />

            <SummaryCard
              label="Approved"
              value={stats.approved}
              icon={<Car size={20} />}
              description="Ready for confirmation"
            />

            <SummaryCard
              label="Completed"
              value={stats.completed}
              icon={<Package size={20} />}
              description="Completed Special Orders"
            />

          </div>

          {/* =====================================================
              ORDER TYPES
          ===================================================== */}

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">

            {/* =================================================
                REGULAR ORDERS
            ================================================= */}

            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

              <div className="flex items-start justify-between gap-4">

                <div className="flex items-center gap-3">

                  <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <ShoppingBag size={20} />
                  </div>

                  <div>
                    <h2 className="font-bold text-slate-900">
                      Regular Orders
                    </h2>

                    <p className="text-sm text-slate-500">
                      Parts purchased from marketplace vendors.
                    </p>
                  </div>

                </div>

                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-500">
                  Coming next
                </span>

              </div>

              <div className="mt-6 p-5 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-sm text-slate-600">
                  Your regular vendor orders will appear
                  here once the standard order and
                  checkout workflow is connected.
                </p>
              </div>

              <div className="mt-5">
                <Link
                  href="/orders/regular"
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#b96d38] hover:text-[#8f5128]"
                >
                  View Regular Orders

                  <ChevronRight size={16} />
                </Link>
              </div>

            </div>

            {/* =================================================
                SPECIAL ORDERS
            ================================================= */}

            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

              <div className="flex items-start justify-between gap-4">

                <div className="flex items-center gap-3">

                  <div className="w-11 h-11 rounded-xl bg-orange-50 text-[#d2834b] flex items-center justify-center">
                    <Sparkles size={20} />
                  </div>

                  <div>
                    <h2 className="font-bold text-slate-900">
                      Special Orders
                    </h2>

                    <p className="text-sm text-slate-500">
                      Parts not currently available in
                      marketplace listings.
                    </p>
                  </div>

                </div>

                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">
                  Live
                </span>

              </div>

              <div className="mt-6 grid grid-cols-3 gap-3">

                <MiniStat
                  label="Total"
                  value={stats.total}
                />

                <MiniStat
                  label="Pending"
                  value={stats.pending}
                />

                <MiniStat
                  label="Confirmed"
                  value={stats.confirmed}
                />

              </div>

              <div className="mt-5">
                <Link
                  href="/orders/special"
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#b96d38] hover:text-[#8f5128]"
                >
                  View Special Orders

                  <ChevronRight size={16} />
                </Link>
              </div>

            </div>

          </div>

          {/* =====================================================
              RECENT SPECIAL ORDERS
          ===================================================== */}

          <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

            <div className="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Recent Special Orders
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  Your most recent Special Order activity.
                </p>
              </div>

              <Link
                href="/orders/special"
                className="text-sm font-bold text-[#b96d38] hover:text-[#8f5128]"
              >
                View all
              </Link>

            </div>

            {/* =================================================
                LOADING
            ================================================= */}

            {isLoadingOrders ? (
              <div className="px-6 py-12 flex items-center justify-center">

                <div className="flex items-center gap-3 text-slate-500">

                  <div className="w-5 h-5 border-2 border-slate-300 border-t-[#d2834b] rounded-full animate-spin" />

                  Loading orders...

                </div>

              </div>

            ) : ordersError ? (

              /* =================================================
                 ERROR
              ================================================= */

              <div className="px-6 py-10 text-center">

                <p className="text-sm text-red-600">
                  {ordersError}
                </p>

              </div>

            ) : recentOrders.length === 0 ? (

              /* =================================================
                 EMPTY STATE
              ================================================= */

              <div className="px-6 py-14 text-center">

                <div className="mx-auto w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                  <Sparkles size={24} />
                </div>

                <h3 className="mt-4 font-bold text-slate-900">
                  No Special Orders yet
                </h3>

                <p className="mt-2 text-sm text-slate-500 max-w-md mx-auto">
                  Can't find the part you need?
                  Place a Special Order and our team
                  will work on sourcing it.
                </p>

                <Link
                  href="/special-order"
                  className="mt-5 inline-flex items-center gap-2 bg-[#d2834b] hover:bg-[#b96d38] text-white px-5 py-2.5 rounded-xl text-sm font-bold"
                >
                  Place Special Order

                  <ChevronRight size={16} />
                </Link>

              </div>

            ) : (

              /* =================================================
                 ORDERS TABLE
              ================================================= */

              <div className="overflow-x-auto">

                <table className="w-full min-w-[760px]">

                  <thead>

                    <tr className="bg-slate-50 border-b border-slate-100">

                      <th className="text-left px-6 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Reference
                      </th>

                      <th className="text-left px-6 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Part
                      </th>

                      <th className="text-left px-6 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Vehicle
                      </th>

                      <th className="text-left px-6 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Date
                      </th>

                      <th className="text-left px-6 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Status
                      </th>

                      <th className="px-6 py-3" />

                    </tr>

                  </thead>

                  <tbody className="divide-y divide-slate-100">

                    {recentOrders.map((order) => (
                      <tr
                        key={order.id}
                        className="hover:bg-slate-50 transition-colors"
                      >

                        {/* Reference */}

                        <td className="px-6 py-4">
                          <span className="font-bold text-slate-900 text-sm">
                            {order.referenceNumber}
                          </span>
                        </td>

                        {/* Part */}

                        <td className="px-6 py-4">

                          <p className="font-semibold text-slate-800 text-sm">
                            {order.partName}
                          </p>

                          <p className="text-xs text-slate-400 mt-0.5">
                            Qty: {order.quantity}
                          </p>

                        </td>

                        {/* Vehicle */}

                        <td className="px-6 py-4">

                          <p className="text-sm font-medium text-slate-700">
                            {order.vehicleName}
                          </p>

                          <p className="text-xs text-slate-400">
                            {order.vehicleMake}{" "}
                            {order.vehicleModel}{" "}
                            {order.vehicleYear}
                          </p>

                        </td>

                        {/* Date */}

                        <td className="px-6 py-4 text-sm text-slate-500">
                          {formatDate(order.createdAt)}
                        </td>

                        {/* Status */}

                        <td className="px-6 py-4">

                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full border text-xs font-bold ${
                              statusStyles[order.status] ||
                              "bg-slate-100 text-slate-600 border-slate-200"
                            }`}
                          >
                            {formatStatus(order.status)}
                          </span>

                        </td>

                        {/* View */}

                        <td className="px-6 py-4 text-right">

                          <Link
                            href={`/orders/special/${order.id}`}
                            className="inline-flex items-center gap-1 text-sm font-bold text-[#b96d38] hover:text-[#8f5128]"
                          >
                            View

                            <ChevronRight size={15} />
                          </Link>

                        </td>

                      </tr>
                    ))}

                  </tbody>

                </table>

              </div>
            )}

          </section>

          {/* =====================================================
              QUICK ACCESS
          ===================================================== */}

          <section className="mt-8">

            <h2 className="text-lg font-bold text-slate-900 mb-4">
              Quick Access
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

              <QuickAccess
                href="/profile"
                icon={<UserRound size={20} />}
                title="Profile"
              />

              <QuickAccess
                href="/messages"
                icon={<Mail size={20} />}
                title="Messages"
              />

              <QuickAccess
                href="/notifications"
                icon={<Bell size={20} />}
                title="Notifications"
              />

              <QuickAccess
                href="/payments"
                icon={<CreditCard size={20} />}
                title="Payments"
              />

            </div>

          </section>

        </div>
      </section>
    </main>
  );
}

/* ============================================================
   SUMMARY CARD
============================================================ */

function SummaryCard({
  label,
  value,
  icon,
  description,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  description: string;
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">

      <div className="flex items-start justify-between gap-4">

        <div>

          <p className="text-xs uppercase tracking-wider font-bold text-slate-400">
            {label}
          </p>

          <p className="text-3xl font-black text-slate-900 mt-2">
            {value}
          </p>

        </div>

        <div className="w-10 h-10 rounded-xl bg-orange-50 text-[#d2834b] flex items-center justify-center">
          {icon}
        </div>

      </div>

      <p className="text-xs text-slate-400 mt-3">
        {description}
      </p>

    </div>
  );
}

/* ============================================================
   MINI STAT
============================================================ */

function MiniStat({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">

      <p className="text-xs text-slate-400 font-semibold">
        {label}
      </p>

      <p className="text-xl font-black text-slate-900 mt-1">
        {value}
      </p>

    </div>
  );
}

/* ============================================================
   QUICK ACCESS
============================================================ */

function QuickAccess({
  href,
  icon,
  title,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
}) {
  return (
    <Link
      href={href}
      className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center gap-3 hover:border-[#d2834b] hover:shadow-sm transition-all"
    >
      <div className="w-10 h-10 rounded-xl bg-slate-50 text-slate-600 flex items-center justify-center">
        {icon}
      </div>

      <span className="font-bold text-sm text-slate-800">
        {title}
      </span>
    </Link>
  );
}