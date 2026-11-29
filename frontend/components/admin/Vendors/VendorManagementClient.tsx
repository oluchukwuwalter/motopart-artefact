"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Check,
  ChevronRight,
  Clock3,
  Eye,
  Loader2,
  Search,
  ShieldCheck,
  Star,
  Store,
  UserRound,
  XCircle,
  Ban,
} from "lucide-react";
import { toast } from "sonner";

import { apiClient } from "@/lib/auth/api-client";

type ApprovalStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "SUSPENDED";

type Vendor = {
  id: string;
  userId?: string;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  phone?: string | null;

  businessName?: string | null;
  shopNumber?: string | null;
  marketName?: string | null;
  laneName?: string | null;

  approvalStatus: ApprovalStatus;
  verified: boolean;
  featured: boolean;

  rejectionReason?: string | null;
  approvedAt?: string | null;
  approvedById?: string | null;

  profileImage?: string | null;

  raw?: any;
};

type ActionType =
  | "approve"
  | "reject"
  | "suspend"
  | "unverify"
  | null;

const STATUS_CONFIG: Record<
  ApprovalStatus,
  {
    label: string;
    className: string;
  }
> = {
  PENDING: {
    label: "Pending",
    className:
      "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  },
  APPROVED: {
    label: "Approved",
    className:
      "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  },
  REJECTED: {
    label: "Rejected",
    className:
      "bg-red-50 text-red-700 ring-1 ring-red-200",
  },
  SUSPENDED: {
    label: "Suspended",
    className:
      "bg-slate-100 text-slate-700 ring-1 ring-slate-200",
  },
};

export default function VendorManagementClient() {
  const [statusFilter, setStatusFilter] =
    useState<ApprovalStatus | "ALL">("ALL");

  const [search, setSearch] = useState("");

  const [selectedVendor, setSelectedVendor] =
    useState<Vendor | null>(null);

  const [action, setAction] =
    useState<ActionType>(null);

  const [actionVendor, setActionVendor] =
    useState<Vendor | null>(null);

  const [reason, setReason] = useState("");

  const [loading, setLoading] =
    useState(false);

  const [refreshKey, setRefreshKey] =
    useState(0);

  // ============================================================
  // FETCH VENDORS
  // ============================================================

  const [vendors, setVendors] =
    useState<Vendor[]>([]);

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  // ============================================================
  // LOAD
  // ============================================================

  useEffect(() => {
  let cancelled = false;

  const load = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response =
        await apiClient.get("/admin/vendors");

      const payload = response.data;

      const rawVendors = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload?.vendors)
            ? payload.vendors
            : [];

      const normalized =
        rawVendors.map(normalizeVendor);

      if (!cancelled) {
        setVendors(normalized);
      }
    } catch (err: any) {
      if (!cancelled) {
        setError(
          err?.response?.data?.message ||
            "Unable to load vendors.",
        );
      }
    } finally {
      if (!cancelled) {
        setIsLoading(false);
      }
    }
  };

  load();

  return () => {
    cancelled = true;
  };
}, [refreshKey]);

    

  // ============================================================
  // COUNTS
  // ============================================================

  const counts = {
    ALL: vendors.length,
    PENDING: vendors.filter(
      (v) => v.approvalStatus === "PENDING",
    ).length,
    APPROVED: vendors.filter(
      (v) => v.approvalStatus === "APPROVED",
    ).length,
    REJECTED: vendors.filter(
      (v) => v.approvalStatus === "REJECTED",
    ).length,
    SUSPENDED: vendors.filter(
      (v) => v.approvalStatus === "SUSPENDED",
    ).length,
  };

  // ============================================================
  // FILTER
  // ============================================================

  const filteredVendors = vendors.filter(
    (vendor) => {
      if (
        statusFilter !== "ALL" &&
        vendor.approvalStatus !== statusFilter
      ) {
        return false;
      }

      const query =
        search.trim().toLowerCase();

      if (!query) return true;

      return [
        vendor.businessName,
        vendor.firstName,
        vendor.lastName,
        vendor.email,
        vendor.phone,
        vendor.marketName,
        vendor.laneName,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query);
    },
  );

  // ============================================================
  // ACTION
  // ============================================================

  const openAction = (
    type: Exclude<ActionType, null>,
    vendor: Vendor,
  ) => {
    setAction(type);
    setActionVendor(vendor);
    setReason("");
  };

  const closeAction = () => {
    if (loading) return;

    setAction(null);
    setActionVendor(null);
    setReason("");
  };

  const performAction = async () => {
    if (!action || !actionVendor) {
      return;
    }

    setLoading(true);

    try {
      let url = "";

      switch (action) {
        case "approve":
          url = `/admin/vendors/${actionVendor.id}/approve`;
          break;

        case "reject":
          url = `/admin/vendors/${actionVendor.id}/reject`;
          break;

        case "suspend":
          url = `/admin/vendors/${actionVendor.id}/suspend`;
          break;

        case "unverify":
          url = `/admin/vendors/${actionVendor.id}/unverify`;
          break;
      }

      const body =
        action === "reject" && reason.trim()
          ? { rejectionReason: reason.trim() }
          : undefined;

      await apiClient.patch(url, body);

      const messages = {
        approve: "Vendor approved successfully.",
        reject: "Vendor rejected successfully.",
        suspend:
          "Vendor suspended successfully.",
        unverify:
          "Vendor verification removed successfully.",
      };

      toast.success(messages[action]);

      closeAction();

      setRefreshKey(
        (current) => current + 1,
      );
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message ||
          `Unable to ${action} vendor.`,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-68px)] bg-[#f5f7fa]">
      {/* ========================================================
          PAGE HEADER
      ======================================================== */}

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <Store className="h-4 w-4" />
                Super Admin
                <ChevronRight className="h-4 w-4" />
                Vendors
              </div>

              <h1 className="mt-2 text-2xl font-bold text-[#172033]">
                Vendor Management
              </h1>

              <p className="mt-1 max-w-3xl text-sm text-slate-500">
                Review vendor applications, manage
                verification status, and control marketplace
                eligibility.
              </p>
            </div>

            <a
              href="/admin/featured"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Star className="h-4 w-4" />
              Featured Vendors
            </a>
          </div>
        </div>
      </header>

      {/* ========================================================
          WORKSPACE
      ======================================================== */}

      <main className="mx-auto max-w-[1440px] p-4 sm:p-6 lg:p-8">
        {/* ======================================================
            STATUS CARDS
        ====================================================== */}

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <StatusCard
            label="All Vendors"
            count={counts.ALL}
            active={statusFilter === "ALL"}
            onClick={() =>
              setStatusFilter("ALL")
            }
            icon={<Store className="h-5 w-5" />}
          />

          <StatusCard
            label="Pending"
            count={counts.PENDING}
            active={
              statusFilter === "PENDING"
            }
            onClick={() =>
              setStatusFilter("PENDING")
            }
            icon={<Clock3 className="h-5 w-5" />}
          />

          <StatusCard
            label="Approved"
            count={counts.APPROVED}
            active={
              statusFilter === "APPROVED"
            }
            onClick={() =>
              setStatusFilter("APPROVED")
            }
            icon={
              <ShieldCheck className="h-5 w-5" />
            }
          />

          <StatusCard
            label="Rejected"
            count={counts.REJECTED}
            active={
              statusFilter === "REJECTED"
            }
            onClick={() =>
              setStatusFilter("REJECTED")
            }
            icon={
              <XCircle className="h-5 w-5" />
            }
          />

          <StatusCard
            label="Suspended"
            count={counts.SUSPENDED}
            active={
              statusFilter === "SUSPENDED"
            }
            onClick={() =>
              setStatusFilter("SUSPENDED")
            }
            icon={<Ban className="h-5 w-5" />}
          />
        </div>

        {/* ======================================================
            TABLE CARD
        ====================================================== */}

        <section className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="font-semibold text-slate-900">
                  {statusFilter === "ALL"
                    ? "All Vendors"
                    : STATUS_CONFIG[
                        statusFilter
                      ].label +
                      " Vendors"}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {filteredVendors.length} vendor
                  {filteredVendors.length === 1
                    ? ""
                    : "s"}
                  displayed
                </p>
              </div>

              <div className="relative w-full lg:w-[360px]">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                <input
                  value={search}
                  onChange={(event) =>
                    setSearch(
                      event.target.value,
                    )
                  }
                  placeholder="Search vendor, shop, email..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#d2834b]"
                />
              </div>
            </div>
          </div>

          {isLoading ? (
            <LoadingTable />
          ) : error ? (
            <div className="p-12 text-center">
              <XCircle className="mx-auto h-9 w-9 text-red-300" />

              <p className="mt-3 text-sm font-semibold text-red-600">
                {error}
              </p>

              <button
                type="button"
                onClick={() =>
                  setRefreshKey(
                    (current) =>
                      current + 1,
                  )
                }
                className="mt-4 rounded-xl bg-[#172033] px-4 py-2.5 text-sm font-semibold text-white"
              >
                Retry
              </button>
            </div>
          ) : filteredVendors.length === 0 ? (
            <div className="p-14 text-center">
              <Store className="mx-auto h-9 w-9 text-slate-300" />

              <p className="mt-3 text-sm font-semibold text-slate-600">
                No vendors found
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Try a different search or status
                filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px]">
                <thead className="border-b border-slate-200 bg-slate-50">
                  <tr>
                    <th className="px-5 py-3 text-left text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      Vendor
                    </th>

                    <th className="px-5 py-3 text-left text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      Shop
                    </th>

                    <th className="px-5 py-3 text-left text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      Market / Lane
                    </th>

                    <th className="px-5 py-3 text-left text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      Approval
                    </th>

                    <th className="px-5 py-3 text-left text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      Trust
                    </th>

                    <th className="px-5 py-3 text-right text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredVendors.map(
                    (vendor) => (
                      <VendorRow
                        key={vendor.id}
                        vendor={vendor}
                        onView={() =>
                          setSelectedVendor(
                            vendor,
                          )
                        }
                        onAction={
                          openAction
                        }
                      />
                    ),
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* ========================================================
          VIEW VENDOR
      ======================================================== */}

      {selectedVendor && (
        <VendorDetailsModal
          vendor={selectedVendor}
          onClose={() =>
            setSelectedVendor(null)
          }
          onAction={openAction}
        />
      )}

      {/* ========================================================
          ACTION MODAL
      ======================================================== */}

      {action && actionVendor && (
        <ActionModal
          action={action}
          vendor={actionVendor}
          reason={reason}
          setReason={setReason}
          loading={loading}
          onClose={closeAction}
          onConfirm={performAction}
        />
      )}
    </div>
  );
}

// ============================================================
// NORMALIZER
// ============================================================

function normalizeVendor(
  raw: any,
): Vendor {
  const profile =
    raw?.vendorProfile ||
    raw?.profile ||
    raw;

  const user =
    profile?.user ||
    raw?.user ||
    {};

  const shop =
    profile?.shop ||
    raw?.shop ||
    user?.shop ||
    {};

  const market =
    shop?.market ||
    raw?.market ||
    {};

  const lane =
    shop?.lane ||
    raw?.lane ||
    {};

  const firstName =
    user?.firstName ??
    profile?.firstName ??
    raw?.firstName ??
    null;

  const lastName =
    user?.lastName ??
    profile?.lastName ??
    raw?.lastName ??
    null;

  const businessName =
    shop?.businessName ??
    profile?.businessName ??
    raw?.businessName ??
    null;

  return {
    id:
      profile?.id ??
      raw?.id,

    userId:
      user?.id ??
      profile?.userId,

    firstName,
    lastName,

    email:
      user?.email ??
      profile?.email ??
      raw?.email ??
      null,

    phone:
      profile?.phone ??
      shop?.bizPhone ??
      raw?.phone ??
      null,

    businessName,

    shopNumber:
      shop?.shopNumber ??
      raw?.shopNumber ??
      null,

    marketName:
      market?.name ??
      raw?.marketName ??
      null,

    laneName:
      lane?.name ??
      raw?.laneName ??
      null,

    approvalStatus:
      profile?.approvalStatus ??
      raw?.approvalStatus ??
      "PENDING",

    verified:
  Boolean(
    raw?.isVerified ??
      profile?.verified ??
      raw?.verified,
  ),

    featured:
  Boolean(
    raw?.featured ??
      profile?.featured,
  ),

    rejectionReason:
      profile?.rejectionReason ??
      raw?.rejectionReason ??
      null,

    approvedAt:
  profile?.approvedAt ??
  raw?.approvedAt ??
  null,

   approvedById:
  raw?.approvedById ??
  profile?.approvedById ??
  null,

  profileImage:
  profile?.profileImage ??
  raw?.profileImage ??
  null,

    raw,
  };
}

function formatDate(value?: string | null) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

// ============================================================
// STATUS CARD
// ============================================================

function StatusCard({
  label,
  count,
  active,
  onClick,
  icon,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-2xl border bg-white p-4 text-left shadow-sm transition ${
        active
          ? "border-[#d2834b] bg-orange-50 ring-1 ring-orange-100"
          : "border-slate-200 hover:border-slate-300"
      }`}
    >
      <div className="flex items-center justify-between">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${
            active
              ? "bg-white text-[#d2834b]"
              : "bg-slate-50 text-slate-500"
          }`}
        >
          {icon}
        </div>

        <span className="text-2xl font-bold text-slate-900">
          {count}
        </span>
      </div>

      <p className="mt-3 text-xs font-bold uppercase tracking-wider text-slate-500">
        {label}
      </p>
    </button>
  );
}

// ============================================================
// VENDOR ROW
// ============================================================

function VendorRow({
  vendor,
  onView,
  onAction,
}: {
  vendor: Vendor;
  onView: () => void;
  onAction: (
    action: Exclude<ActionType, null>,
    vendor: Vendor,
  ) => void;
}) {
  const displayName =
    [vendor.firstName, vendor.lastName]
      .filter(Boolean)
      .join(" ") ||
    "Vendor Account";

  const status =
    STATUS_CONFIG[
      vendor.approvalStatus
    ] || STATUS_CONFIG.PENDING;

  return (
    <tr className="hover:bg-slate-50/60">
      <td className="px-5 py-4">
        <div className="flex items-center gap-3">
          {vendor.profileImage ? (
            <img
              src={vendor.profileImage}
              alt={displayName}
              className="h-11 w-11 rounded-xl object-cover ring-1 ring-slate-200"
            />
          ) : (
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
              <UserRound className="h-5 w-5" />
            </div>
          )}

          <div className="min-w-0">
            <p className="font-semibold text-slate-900">
              {displayName}
            </p>

            <p className="mt-0.5 truncate text-xs text-slate-500">
              {vendor.email ||
                "No email available"}
            </p>

            {vendor.phone && (
              <p className="mt-0.5 text-xs text-slate-400">
                {vendor.phone}
              </p>
            )}
          </div>
        </div>
      </td>

      <td className="px-5 py-4">
        <p className="font-semibold text-slate-800">
          {vendor.businessName ||
            "Shop not configured"}
        </p>

        {vendor.shopNumber && (
          <p className="mt-1 text-xs text-slate-500">
            Shop {vendor.shopNumber}
          </p>
        )}
      </td>

      <td className="px-5 py-4">
        <p className="text-sm font-medium text-slate-700">
          {vendor.marketName ||
            "Market not available"}
        </p>

        {vendor.laneName && (
          <p className="mt-1 text-xs text-slate-400">
            {vendor.laneName}
          </p>
        )}
      </td>

      <td className="px-5 py-4">
        <span
          className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${status.className}`}
        >
          {status.label}
        </span>
      </td>

      <td className="px-5 py-4">
        <div className="flex flex-wrap gap-1.5">
          {vendor.verified && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700">
              <ShieldCheck className="h-3 w-3" />
              Verified
            </span>
          )}

          {vendor.featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-700">
              <Star className="h-3 w-3 fill-current" />
              Featured
            </span>
          )}
        </div>
      </td>

      <td className="px-5 py-4">
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onView}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
          >
            <Eye className="h-3.5 w-3.5" />
            View
          </button>

          {vendor.approvalStatus ===
            "PENDING" && (
            <button
              type="button"
              onClick={() =>
                onAction(
                  "approve",
                  vendor,
                )
              }
              className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
            >
              Approve
            </button>
          )}

          {vendor.approvalStatus ===
            "APPROVED" && (
            <button
              type="button"
              onClick={() =>
                onAction(
                  "suspend",
                  vendor,
                )
              }
              className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
            >
              Suspend
            </button>
          )}

          {vendor.approvalStatus ===
            "SUSPENDED" && (
            <button
              type="button"
              onClick={() =>
                onAction(
                  "approve",
                  vendor,
                )
              }
              className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
            >
              Reinstate
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}

// ============================================================
// DETAILS MODAL
// ============================================================

function VendorDetailsModal({
  vendor,
  onClose,
  onAction,
}: {
  vendor: Vendor;
  onClose: () => void;
  onAction: (
    action: Exclude<ActionType, null>,
    vendor: Vendor,
  ) => void;
}) {
  const displayName =
    [vendor.firstName, vendor.lastName]
      .filter(Boolean)
      .join(" ") ||
    "Vendor Account";

  const status =
    STATUS_CONFIG[
      vendor.approvalStatus
    ] || STATUS_CONFIG.PENDING;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-5">
          <div>
            <div className="flex items-center gap-2">
              <Store className="h-4 w-4 text-[#d2834b]" />

              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Vendor Profile
              </p>
            </div>

            <h2 className="mt-1 text-xl font-bold text-slate-900">
              {displayName}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <XCircle className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-3 py-1.5 text-xs font-bold ${status.className}`}
            >
              {status.label}
            </span>

            {vendor.verified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verified
              </span>
            )}

            {vendor.featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700">
                <Star className="h-3.5 w-3.5 fill-current" />
                Featured
              </span>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <InfoCard
              title="Contact"
              rows={[
                [
                  "Name",
                  displayName,
                ],
                [
                  "Email",
                  vendor.email ||
                    "Not available",
                ],
                [
                  "Phone",
                  vendor.phone ||
                    "Not available",
                ],
              ]}
            />

            <InfoCard
              title="Shop"
              rows={[
                [
                  "Business",
                  vendor.businessName ||
                    "Not configured",
                ],
                [
                  "Shop Number",
                  vendor.shopNumber ||
                    "Not available",
                ],
                [
                  "Market",
                  vendor.marketName ||
                    "Not available",
                ],
                [
                  "Lane",
                  vendor.laneName ||
                    "Not available",
                ],
              ]}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
  <InfoCard
    title="Verification"
    rows={[
      [
        "Approval",
        STATUS_CONFIG[vendor.approvalStatus]?.label ||
          vendor.approvalStatus,
      ],
      [
        "Verified",
        vendor.verified ? "Yes" : "No",
      ],
      [
        "Featured",
        vendor.featured ? "Yes" : "No",
      ],
      [
        "Approved At",
        formatDate(vendor.approvedAt),
      ],
      [
  "Approved By",
  vendor.approvedById ||
    "Not available",
]   ,
    ]}
  />

  <InfoCard
    title="Marketplace Access"
    rows={[
      [
        "Marketplace",
        vendor.approvalStatus === "APPROVED"
          ? "Eligible"
          : "Restricted",
      ],
      [
        "Verified Badge",
        vendor.verified
          ? "Visible"
          : "Hidden",
      ],
      [
        "Featured Placement",
        vendor.featured
          ? "Enabled"
          : "Not enabled",
      ],
      [
        "Product Orders",
        vendor.approvalStatus === "APPROVED"
          ? "Eligible"
          : "Blocked",
      ],
    ]}
  />
</div>

          {vendor.rejectionReason && (
            <div className="rounded-xl border border-red-100 bg-red-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-red-500">
                Rejection Reason
              </p>

              <p className="mt-2 text-sm text-red-800">
                {vendor.rejectionReason}
              </p>
            </div>
          )}

          <div className="rounded-xl border border-orange-100 bg-orange-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#b06a38]">
              Marketplace Eligibility
            </p>

            <p className="mt-2 text-sm leading-6 text-slate-700">
              {vendor.approvalStatus ===
              "APPROVED"
                ? "This vendor is approved and verified for marketplace participation."
                : "This vendor is not currently approved for marketplace participation."}
            </p>
          </div>

          <div className="flex flex-wrap justify-end gap-2 border-t border-slate-200 pt-5">
            {vendor.approvalStatus ===
              "PENDING" && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    onAction(
                      "reject",
                      vendor,
                    )
                  }
                  className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100"
                >
                  Reject
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onAction(
                      "approve",
                      vendor,
                    )
                  }
                  className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  Approve Vendor
                </button>
              </>
            )}

            {vendor.approvalStatus ===
              "APPROVED" && (
              <>
                {vendor.verified && (
                  <button
                    type="button"
                    onClick={() =>
                      onAction(
                        "unverify",
                        vendor,
                      )
                    }
                    className="rounded-xl bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-700 hover:bg-amber-100"
                  >
                    Unverify
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    onAction(
                      "suspend",
                      vendor,
                    )
                  }
                  className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100"
                >
                  Suspend
                </button>
              </>
            )}

            {vendor.approvalStatus ===
              "SUSPENDED" && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    onAction(
                      "approve",
                      vendor,
                    )
                  }
                  className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  Reinstate
                </button>

                {vendor.verified && (
                  <button
                    type="button"
                    onClick={() =>
                      onAction(
                        "unverify",
                        vendor,
                      )
                    }
                    className="rounded-xl bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-700"
                  >
                    Unverify
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// INFO CARD
// ============================================================

function InfoCard({
  title,
  rows,
}: {
  title: string;
  rows: [string, string][];
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200">
      <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
        <h3 className="text-sm font-bold text-slate-800">
          {title}
        </h3>
      </div>

      <div className="divide-y divide-slate-100">
        {rows.map(([label, value]) => (
          <div
            key={label}
            className="flex gap-4 px-4 py-3"
          >
            <span className="w-28 shrink-0 text-xs font-semibold text-slate-400">
              {label}
            </span>

            <span className="min-w-0 break-words text-sm font-medium text-slate-700">
              {value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// ACTION MODAL
// ============================================================

function ActionModal({
  action,
  vendor,
  reason,
  setReason,
  loading,
  onClose,
  onConfirm,
}: {
  action: Exclude<ActionType, null>;
  vendor: Vendor;
  reason: string;
  setReason: (value: string) => void;
  loading: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const displayName =
    [vendor.firstName, vendor.lastName]
      .filter(Boolean)
      .join(" ") ||
    vendor.businessName ||
    "this vendor";

  const config = {
    approve: {
      title: "Approve Vendor",
      description:
        "Approving this vendor will make the vendor verified and eligible for marketplace participation.",
      button: "Approve Vendor",
      buttonClass:
        "bg-emerald-600 hover:bg-emerald-700",
    },
    reject: {
      title: "Reject Vendor",
      description:
        "Reject this vendor application. The vendor will not be eligible for marketplace participation.",
      button: "Reject Vendor",
      buttonClass:
        "bg-red-600 hover:bg-red-700",
    },
    suspend: {
      title: "Suspend Vendor",
      description:
        "Suspending this vendor will remove verification and marketplace eligibility.",
      button: "Suspend Vendor",
      buttonClass:
        "bg-red-600 hover:bg-red-700",
    },
    unverify: {
      title: "Remove Verification",
      description:
        "This will remove the vendor's verified status without deleting the vendor record.",
      button: "Remove Verification",
      buttonClass:
        "bg-amber-600 hover:bg-amber-700",
    },
  }[action];

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="border-b border-slate-200 px-6 py-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              {config.title}
            </h2>

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
            >
              <XCircle className="h-5 w-5" />
            </button>
          </div>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {config.description}
          </p>
        </div>

        <div className="p-6">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Vendor
            </p>

            <p className="mt-1 font-semibold text-slate-900">
              {displayName}
            </p>

            {vendor.businessName && (
              <p className="mt-1 text-xs text-slate-500">
                {vendor.businessName}
              </p>
            )}
          </div>

          {action === "reject" && (
            <div className="mt-4">
              <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                Rejection Reason
                <span className="ml-1 text-xs font-normal text-slate-400">
                  optional
                </span>
              </label>

              <textarea
                value={reason}
                onChange={(event) =>
                  setReason(
                    event.target.value,
                  )
                }
                rows={4}
                placeholder="Explain why this vendor application is being rejected..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#d2834b]"
              />
            </div>
          )}

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={onConfirm}
              disabled={loading}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white ${config.buttonClass} disabled:opacity-50`}
            >
              {loading && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}

              {loading
                ? "Processing..."
                : config.button}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// LOADING TABLE
// ============================================================

function LoadingTable() {
  return (
    <div className="space-y-3 p-5">
      {Array.from({ length: 6 }).map(
        (_, index) => (
          <div
            key={index}
            className="grid grid-cols-6 gap-4"
          >
            {Array.from({
              length: 6,
            }).map((__, cell) => (
              <div
                key={cell}
                className="h-12 animate-pulse rounded-lg bg-slate-100"
              />
            ))}
          </div>
        ),
      )}
    </div>
  );
}