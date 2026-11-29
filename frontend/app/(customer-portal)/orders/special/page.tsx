"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronRight,
  Loader2,
  PackageSearch,
  Sparkles,
} from "lucide-react";

import { useAuth } from "@/context/auth-context";
import { useRouter } from "next/navigation";
import { specialOrderApiClient } from "@/lib/api/special-order-client";

interface SpecialOrder {
  id: string;
  referenceNumber: string;
  partName: string;
  partNumber?: string | null;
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

export default function SpecialOrdersPage() {
  const router = useRouter();

  const {
    isAuthenticated,
    isLoading: authLoading,
  } = useAuth();

  const [orders, setOrders] = useState<
    SpecialOrder[]
  >([]);

  const [isLoading, setIsLoading] =
    useState(true);

  const [errorMessage, setErrorMessage] =
    useState("");

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (!isAuthenticated) {
      router.replace(
        `/signin?returnTo=${encodeURIComponent(
          "/orders/special",
        )}`,
      );
    }
  }, [
    authLoading,
    isAuthenticated,
    router,
  ]);

  useEffect(() => {
    if (authLoading || !isAuthenticated) {
      return;
    }

    const loadOrders = async () => {
      try {
        setIsLoading(true);
        setErrorMessage("");

        const response =
          await specialOrderApiClient.get<
            SpecialOrder[]
          >("/special-orders/my");

        setOrders(
          Array.isArray(response.data)
            ? response.data
            : [],
        );
      } catch (error: any) {
        console.error(
          "Unable to load Special Orders:",
          error,
        );

        setErrorMessage(
          error.response?.data?.message ||
            "Unable to load your Special Orders.",
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadOrders();
  }, [authLoading, isAuthenticated]);

  if (authLoading || !isAuthenticated) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2
          size={24}
          className="animate-spin text-[#d2834b]"
        />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="mb-8">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900 mb-5"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>

          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-11 h-11 rounded-xl bg-orange-50 text-[#d2834b] flex items-center justify-center">
                  <Sparkles size={21} />
                </div>

                <p className="text-xs uppercase tracking-[0.2em] font-bold text-[#d2834b]">
                  My Orders
                </p>
              </div>

              <h1 className="text-3xl md:text-4xl font-black text-slate-900">
                Special Orders
              </h1>

              <p className="mt-2 text-slate-500">
                Track parts requested when they are
                not available in the marketplace listings.
              </p>
            </div>

            <Link
              href="/special-order"
              className="inline-flex items-center justify-center gap-2 bg-[#d2834b] hover:bg-[#b96d38] text-white px-5 py-3 rounded-xl font-bold"
            >
              <Sparkles size={18} />
              Place Special Order
            </Link>
          </div>
        </div>

        {/* Content */}
        <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

          {isLoading ? (
            <div className="py-20 flex justify-center">
              <div className="flex items-center gap-3 text-slate-500">
                <Loader2
                  size={20}
                  className="animate-spin"
                />
                Loading your Special Orders...
              </div>
            </div>
          ) : errorMessage ? (
            <div className="py-16 px-6 text-center">
              <p className="text-red-600">
                {errorMessage}
              </p>
            </div>
          ) : orders.length === 0 ? (
            <div className="py-20 px-6 text-center">
              <div className="mx-auto w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                <PackageSearch size={28} />
              </div>

              <h2 className="mt-5 text-xl font-bold text-slate-900">
                No Special Orders
              </h2>

              <p className="mt-2 text-slate-500 max-w-md mx-auto">
                You have not submitted a Special Order
                yet.
              </p>

              <Link
                href="/special-order"
                className="mt-6 inline-flex items-center gap-2 bg-[#d2834b] hover:bg-[#b96d38] text-white px-5 py-3 rounded-xl font-bold"
              >
                Place Special Order
                <ChevronRight size={17} />
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="text-left px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Reference
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Part
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Vehicle
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Quantity
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Date
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Status
                    </th>

                    <th className="px-6 py-4" />
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {orders.map((order) => (
                    <tr
                      key={order.id}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-6 py-5">
                        <p className="font-bold text-slate-900 text-sm">
                          {order.referenceNumber}
                        </p>

                        {order.partNumber && (
                          <p className="text-xs text-slate-400 mt-1">
                            OEM: {order.partNumber}
                          </p>
                        )}
                      </td>

                      <td className="px-6 py-5">
                        <p className="font-semibold text-slate-800">
                          {order.partName}
                        </p>
                      </td>

                      <td className="px-6 py-5">
                        <p className="font-medium text-slate-700">
                          {order.vehicleName}
                        </p>

                        <p className="text-xs text-slate-400 mt-1">
                          {order.vehicleMake}{" "}
                          {order.vehicleModel}{" "}
                          {order.vehicleYear}
                        </p>
                      </td>

                      <td className="px-6 py-5 text-sm text-slate-600">
                        {order.quantity}
                      </td>

                      <td className="px-6 py-5 text-sm text-slate-500">
                        {formatDate(
                          order.createdAt,
                        )}
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`inline-flex items-center px-3 py-1.5 rounded-full border text-xs font-bold ${
                            statusStyles[
                              order.status
                            ] ||
                            "bg-slate-100 text-slate-600 border-slate-200"
                          }`}
                        >
                          {formatStatus(
                            order.status,
                          )}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-right">
                        <Link
                          href={`/orders/special/${order.id}`}
                          className="inline-flex items-center gap-1 text-sm font-bold text-[#b96d38] hover:text-[#8f5128]"
                        >
                          View
                          <ChevronRight size={16} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}