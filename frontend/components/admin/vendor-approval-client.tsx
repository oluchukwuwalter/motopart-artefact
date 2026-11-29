"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ExternalLink,
  Loader2,
  ShieldAlert,
  XCircle,
} from "lucide-react";

import {
  useApproveVendor,
  useRejectVendor,
  useSuspendVendor,
  useUnverifyVendor,
  useVendors,
} from "@/hooks/fetch/use-vendors-verification";

export default function VendorApprovalClient() {
  const { data: vendors = [], isLoading } = useVendors();

  const approveVendor = useApproveVendor();
  const rejectVendor = useRejectVendor();
  const suspendVendor = useSuspendVendor();
  const unverifyVendor = useUnverifyVendor();

  const [processingId, setProcessingId] = useState<string | null>(null);

  const sortedVendors = useMemo(() => {
    const priority: Record<string, number> = {
      PENDING: 1,
      REJECTED: 2,
      SUSPENDED: 3,
      APPROVED: 4,
    };

    return [...vendors].sort(
      (a, b) =>
        (priority[a.approvalStatus] ?? 99) -
        (priority[b.approvalStatus] ?? 99),
    );
  }, [vendors]);

  const handleApprove = (shopId: string) => {
    setProcessingId(shopId);

    approveVendor.mutate(shopId, {
      onSettled: () => setProcessingId(null),
    });
  };

  const handleReject = (shopId: string) => {
    const reason = window.prompt(
      "Enter the reason for rejecting this vendor:",
    );

    if (!reason?.trim()) return;

    setProcessingId(shopId);

    rejectVendor.mutate(
      {
        shopId,
        rejectionReason: reason.trim(),
      },
      {
        onSettled: () => setProcessingId(null),
      },
    );
  };

  const handleSuspend = (shopId: string) => {
    const reason = window.prompt(
      "Enter the reason for suspending this vendor:",
    );

    setProcessingId(shopId);

    suspendVendor.mutate(
      {
        shopId,
        reason: reason?.trim() || undefined,
      },
      {
        onSettled: () => setProcessingId(null),
      },
    );
  };

  const handleUnverify = (shopId: string) => {
    const confirmed = window.confirm(
      "Return this vendor to Pending status?",
    );

    if (!confirmed) return;

    setProcessingId(shopId);

    unverifyVendor.mutate(shopId, {
      onSettled: () => setProcessingId(null),
    });
  };

  const statusClasses: Record<string, string> = {
    PENDING: "bg-amber-100 text-amber-800",
    APPROVED: "bg-green-100 text-green-800",
    REJECTED: "bg-red-100 text-red-800",
    SUSPENDED: "bg-slate-200 text-slate-700",
  };

  const statusLabel: Record<string, string> = {
    PENDING: "Pending",
    APPROVED: "Approved",
    REJECTED: "Rejected",
    SUSPENDED: "Suspended",
  };

  return (
    <section className="mt-8 sm:mt-5 p-2 sm:p-2 max-w-7xl mx-auto">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Vendor Approval
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Review, approve, reject, or suspend marketplace vendors.
          </p>
        </div>

        <div className="text-sm text-slate-500">
          {vendors.length} vendor{vendors.length === 1 ? "" : "s"}
        </div>
      </div>

      <div className="shadow ring-1 ring-black ring-opacity-5 rounded-lg bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-300">
            <thead className="bg-gray-50 hidden sm:table-header-group">
              <tr>
                <th className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900">
                  Business
                </th>

                <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                  Status
                </th>

                <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                  Verified
                </th>

                <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                  Featured
                </th>

                <th className="relative py-3.5 pl-3 pr-4 text-right text-sm font-semibold text-gray-900">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200 bg-white block sm:table-row-group">
              {isLoading ? (
                [1, 2, 3].map((i) => (
                  <tr
                    key={i}
                    className="block sm:table-row p-4 sm:p-0"
                  >
                    <td className="py-2 sm:py-4 sm:pl-4 sm:pr-3 block sm:table-cell">
                      <div className="h-4 w-40 bg-gray-200 animate-pulse rounded" />
                    </td>

                    <td className="py-2 sm:py-4 sm:px-3 block sm:table-cell">
                      <div className="h-6 w-24 bg-gray-200 animate-pulse rounded-full" />
                    </td>

                    <td className="py-2 sm:py-4 sm:px-3 block sm:table-cell">
                      <div className="h-4 w-16 bg-gray-200 animate-pulse rounded" />
                    </td>

                    <td className="py-2 sm:py-4 sm:px-3 block sm:table-cell">
                      <div className="h-4 w-16 bg-gray-200 animate-pulse rounded" />
                    </td>

                    <td className="py-2 sm:py-4 sm:pl-3 sm:pr-4 block sm:table-cell">
                      <div className="h-8 w-32 bg-gray-200 animate-pulse rounded" />
                    </td>
                  </tr>
                ))
              ) : sortedVendors.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-12 text-center text-slate-500"
                  >
                    No vendors found.
                  </td>
                </tr>
              ) : (
                sortedVendors.map((vendor) => {
                  const isProcessing =
                    processingId === vendor.id;

                  return (
                    <tr
                      key={vendor.id}
                      className="block sm:table-row p-4 sm:p-0 border-b border-gray-100 sm:border-0 last:border-0"
                    >
                      <td className="py-2 sm:py-4 sm:pl-4 sm:pr-3 block sm:table-cell">
                        <span className="sm:hidden text-xs text-gray-500 block uppercase tracking-wide mb-1">
                          Business
                        </span>

                        <div className="font-semibold text-slate-900">
                          {vendor.businessName}
                        </div>

                        {vendor.user?.email && (
                          <div className="text-xs text-slate-500 mt-1">
                            {vendor.user.email}
                          </div>
                        )}
                      </td>

                      <td className="py-2 sm:py-4 sm:px-3 block sm:table-cell">
                        <span className="sm:hidden text-xs text-gray-500 block uppercase tracking-wide mb-1">
                          Status
                        </span>

                        <span
                          className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${
                            statusClasses[
                              vendor.approvalStatus
                            ] ?? "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {statusLabel[vendor.approvalStatus] ??
                            vendor.approvalStatus}
                        </span>

                        {vendor.rejectionReason && (
                          <div className="text-xs text-red-600 mt-1 max-w-xs">
                            {vendor.rejectionReason}
                          </div>
                        )}
                      </td>

                      <td className="py-2 sm:py-4 sm:px-3 block sm:table-cell">
                        <span className="sm:hidden text-xs text-gray-500 block uppercase tracking-wide mb-1">
                          Verified
                        </span>

                        {vendor.isVerified ? (
                          <span className="inline-flex items-center gap-1 text-sm font-medium text-green-700">
                            <CheckCircle2 className="w-4 h-4" />
                            Yes
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-sm font-medium text-slate-500">
                            <XCircle className="w-4 h-4" />
                            No
                          </span>
                        )}
                      </td>

                      <td className="py-2 sm:py-4 sm:px-3 block sm:table-cell">
                        <span className="sm:hidden text-xs text-gray-500 block uppercase tracking-wide mb-1">
                          Featured
                        </span>

                        {vendor.featured ? (
                          <span className="text-sm font-medium text-orange-600">
                            Yes
                          </span>
                        ) : (
                          <span className="text-sm text-slate-400">
                            No
                          </span>
                        )}
                      </td>

                      <td className="py-3 sm:py-4 sm:pl-3 sm:pr-4 block sm:table-cell">
                        <div className="flex flex-wrap items-center justify-start sm:justify-end gap-2">
                          <Link
                            href={`/shop/${vendor.id}`}
                            target="_blank"
                            className="flex items-center justify-center gap-1.5 bg-slate-100 text-slate-700 px-3 py-1.5 rounded text-sm font-semibold hover:bg-slate-200 transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            View
                          </Link>

                          {vendor.approvalStatus === "PENDING" && (
                            <>
                              <button
                                onClick={() =>
                                  handleApprove(vendor.id)
                                }
                                disabled={!!processingId}
                                className="flex items-center justify-center gap-1.5 bg-green-600 text-white px-3 py-1.5 rounded text-sm font-semibold hover:bg-green-700 disabled:opacity-50"
                              >
                                {isProcessing ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <>
                                    <CheckCircle2 className="w-4 h-4" />
                                    Approve
                                  </>
                                )}
                              </button>

                              <button
                                onClick={() =>
                                  handleReject(vendor.id)
                                }
                                disabled={!!processingId}
                                className="flex items-center justify-center gap-1.5 bg-red-600 text-white px-3 py-1.5 rounded text-sm font-semibold hover:bg-red-700 disabled:opacity-50"
                              >
                                <XCircle className="w-4 h-4" />
                                Reject
                              </button>
                            </>
                          )}

                          {vendor.approvalStatus === "APPROVED" && (
                            <button
                              onClick={() =>
                                handleSuspend(vendor.id)
                              }
                              disabled={!!processingId}
                              className="flex items-center justify-center gap-1.5 bg-slate-700 text-white px-3 py-1.5 rounded text-sm font-semibold hover:bg-slate-800 disabled:opacity-50"
                            >
                              {isProcessing ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <>
                                  <ShieldAlert className="w-4 h-4" />
                                  Suspend
                                </>
                              )}
                            </button>
                          )}

                          {vendor.approvalStatus === "REJECTED" && (
                            <button
                              onClick={() =>
                                handleApprove(vendor.id)
                              }
                              disabled={!!processingId}
                              className="flex items-center justify-center gap-1.5 bg-green-600 text-white px-3 py-1.5 rounded text-sm font-semibold hover:bg-green-700 disabled:opacity-50"
                            >
                              {isProcessing ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <>
                                  <CheckCircle2 className="w-4 h-4" />
                                  Approve
                                </>
                              )}
                            </button>
                          )}

                          {vendor.approvalStatus === "SUSPENDED" && (
                            <button
                              onClick={() =>
                                handleApprove(vendor.id)
                              }
                              disabled={!!processingId}
                              className="flex items-center justify-center gap-1.5 bg-green-600 text-white px-3 py-1.5 rounded text-sm font-semibold hover:bg-green-700 disabled:opacity-50"
                            >
                              {isProcessing ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <>
                                  <CheckCircle2 className="w-4 h-4" />
                                  Reinstate
                                </>
                              )}
                            </button>
                          )}

                          {vendor.approvalStatus !== "PENDING" && (
                            <button
                              onClick={() =>
                                handleUnverify(vendor.id)
                              }
                              disabled={!!processingId}
                              className="px-3 py-1.5 rounded text-sm font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                            >
                              Set Pending
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}