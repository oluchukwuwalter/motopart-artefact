"use client";

import Link from "next/link";

import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  CircleAlert,
  Clock3,
  MapPin,
  Package,
  Plus,
  Settings2,
  ShieldCheck,
  Store,
  UserRound,
} from "lucide-react";

import { useVendorProfile } from "@/hooks/fetch/use-vendor-onboarding";
import { cn } from "@/lib/utils";

/* =========================================================
   TYPES
========================================================= */

interface VendorProfileData {
  profile?: {
  approvalStatus?: string;
  approvedAt?: string | null;
  rejectionReason?: string | null;

  phone?: string | null;
  dob?: string | null;
  homeAddress?: string | null;
  state?: string | null;
  lga?: string | null;
  profileImage?: string | null;

  user?: {
    firstName?: string;
    otherNames?: string | null;
    lastName?: string;
    email?: string;
    emailVerified?: boolean;
  };
};

  shop?: {
    id?: string;
    businessName?: string;
    marketId?: string;
    laneId?: string;
    shopNumber?: string;
    bizRegNum?: string;
    bizPhone?: string;
    bizEmail?: string;
    preferredContact?: string;
    market?: {
      id?: string;
      name?: string;
    };
    lane?: {
      id?: string;
      name?: string;
    };
    inventory?: unknown[];
    joinedCategories?: unknown[];
    joinedSubCategories?: unknown[];
  };

  joinedCategoryIds?: string[];
  joinedSubCategoryIds?: string[];
  inventory?: unknown[];
}

/* =========================================================
   STATUS CONFIGURATION
========================================================= */

function getApprovalStatus(status?: string) {
  switch (status?.toUpperCase()) {
    case "APPROVED":
      return {
        label: "Approved",
        className:
          "border-emerald-200 bg-emerald-50 text-emerald-700",
        icon: BadgeCheck,
      };

    case "REJECTED":
      return {
        label: "Rejected",
        className:
          "border-red-200 bg-red-50 text-red-700",
        icon: CircleAlert,
      };

    case "SUSPENDED":
      return {
        label: "Suspended",
        className:
          "border-red-200 bg-red-50 text-red-700",
        icon: CircleAlert,
      };

    case "PENDING":
    default:
      return {
        label: "Pending Review",
        className:
          "border-amber-200 bg-amber-50 text-amber-700",
        icon: Clock3,
      };
  }
}

/* =========================================================
   PROGRESS ITEM
========================================================= */

function ProgressItem({
  number,
  title,
  description,
  completed,
  href,
}: {
  number: number;
  title: string;
  description: string;
  completed: boolean;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-orange-200 hover:shadow-sm"
    >
      <div
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-extrabold",
          completed
            ? "bg-emerald-100 text-emerald-700"
            : "bg-slate-100 text-slate-500",
        )}
      >
        {completed ? (
          <CheckCircle2 className="h-5 w-5" />
        ) : (
          number
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-slate-800">
            {title}
          </h3>

          <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:text-[#d2834b]" />
        </div>

        <p className="mt-1 text-xs leading-5 text-slate-500">
          {description}
        </p>
      </div>
    </Link>
  );
}

/* =========================================================
   STAT CARD
========================================================= */

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  href,
}: {
  title: string;
  value: string | number;
  description: string;
  icon: typeof Package;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
            {title}
          </p>

          <p className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
            {value}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {description}
          </p>
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#d2834b] transition group-hover:bg-[#172033] group-hover:text-white">
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Link>
  );
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function VendorDashboard() {
  const {
    data: profileData,
    isLoading,
    isError,
  } = useVendorProfile();

  const data = (profileData ?? {}) as VendorProfileData;

  const profile = data.profile ?? {};
  const user = profile.user ?? {};
  const shop = data.shop ?? {};

  /* =======================================================
     NORMALIZE EXISTING API SHAPES
  ======================================================= */

  const inventory =
    data.inventory ??
    shop.inventory ??
    [];

  const joinedCategories =
    data.joinedCategoryIds ??
    shop.joinedCategories ??
    [];

  const joinedSubCategories =
    data.joinedSubCategoryIds ??
    shop.joinedSubCategories ??
    [];

  /* =======================================================
     INVENTORY TAXONOMY SUMMARY
  ======================================================= */

  const inventoryCategories = Array.from(
    new Map(
      inventory
        .map((item: any) => {
          const category =
            item?.globalItem?.subCategory?.category;

          if (!category?.id) return null;

          return [category.id, category];
        })
        .filter(Boolean) as [string, any][],
    ).values(),
  );

  const inventorySubCategories = Array.from(
    new Map(
      inventory
        .map((item: any) => {
          const subCategory =
            item?.globalItem?.subCategory;

          if (!subCategory?.id) return null;

          return [subCategory.id, subCategory];
        })
        .filter(Boolean) as [string, any][],
    ).values(),
  );

  const categoryCount = inventoryCategories.length;
  const subCategoryCount = inventorySubCategories.length;

  /* =======================================================
     PERSONAL PROFILE COMPLETION
  ======================================================= */

  /* =======================================================
   PERSONAL PROFILE COMPLETION
======================================================= */

const personalProfileComplete =
  Boolean(user.firstName?.trim()) &&
  Boolean(user.lastName?.trim()) &&
  Boolean(profile.phone?.trim()) &&
  Boolean(profile.state?.trim()) &&
  Boolean(profile.lga?.trim());
  /* =======================================================
     SHOP COMPLETION
  ======================================================= */

  const shopComplete =
    Boolean(shop.businessName) &&
    Boolean(shop.marketId) &&
    Boolean(shop.laneId) &&
    Boolean(shop.shopNumber) &&
    Boolean(shop.bizPhone);

  /* =======================================================
     CATEGORY COMPLETION
  ======================================================= */

  // A vendor has completed the category step when their inventory
  // contains products with valid category/subcategory taxonomy.
  // This keeps onboarding progress aligned with the actual catalogue
  // while preserving joinedCategories for the explicit setup data.
  const categorySetupComplete = inventoryCategories.length > 0;

  /* =======================================================
     INVENTORY COMPLETION
  ======================================================= */

  const inventoryComplete =
    Array.isArray(inventory) &&
    inventory.length > 0;

  /* =======================================================
     ONBOARDING PROGRESS
  ======================================================= */

  const completedSteps = [
    personalProfileComplete,
    shopComplete,
    categorySetupComplete,
    inventoryComplete,
  ].filter(Boolean).length;

  const progressPercentage = Math.round(
    (completedSteps / 4) * 100,
  );

  /* =======================================================
     APPROVAL STATUS
  ======================================================= */

  const approval = getApprovalStatus(
    profile.approvalStatus,
  );

  const ApprovalIcon = approval.icon;

  /* =======================================================
     DISPLAY NAME
  ======================================================= */

  const displayName =
    `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() ||
    "Vendor";

  /* =======================================================
     LOADING
  ======================================================= */

  if (isLoading) {
    return (
      <main className="min-h-full bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl animate-pulse space-y-6">
          <div className="h-32 rounded-2xl bg-white" />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-32 rounded-2xl bg-white"
              />
            ))}
          </div>

          <div className="h-96 rounded-2xl bg-white" />
        </div>
      </main>
    );
  }

  /* =======================================================
     ERROR
  ======================================================= */

  if (isError) {
    return (
      <main className="min-h-full bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <CircleAlert className="mx-auto h-8 w-8 text-red-500" />

          <h1 className="mt-3 text-lg font-bold text-red-800">
            Unable to load your vendor dashboard
          </h1>

          <p className="mt-2 text-sm text-red-600">
            Please refresh the page or try again later.
          </p>
        </div>
      </main>
    );
  }

  /* =======================================================
     DASHBOARD
  ======================================================= */

  return (
    <main className="min-h-full bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* =====================================================
            HEADER
        ====================================================== */}

        <section className="overflow-hidden rounded-2xl bg-[#172033] shadow-sm">
          <div className="relative px-5 py-7 sm:px-7 lg:px-8">
            <div className="absolute -right-12 -top-16 h-48 w-48 rounded-full bg-white/5" />
            <div className="absolute -bottom-24 right-24 h-48 w-48 rounded-full bg-[#d2834b]/10" />

            <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#d2834b]">
                  Vendor Dashboard
                </p>

                <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  Welcome, {displayName}
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
                  Manage your shop, inventory and vendor account
                  from one place.
                </p>
              </div>

              <div
                className={cn(
                  "inline-flex w-fit items-center gap-2 rounded-full border px-3 py-2 text-xs font-bold",
                  approval.className,
                )}
              >
                <ApprovalIcon className="h-4 w-4" />

                <span>
                  Vendor Status: {approval.label}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            QUICK STATS
        ====================================================== */}

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Shop Status"
            value={shopComplete ? "Ready" : "Incomplete"}
            description={
              shopComplete
                ? "Shop details are configured"
                : "Complete your shop setup"
            }
            icon={Store}
            href="/vendor/shop"
          />

          <StatCard
            title="Categories"
            value={categoryCount}
            description="Categories in inventory"
            icon={Package}
            href="/vendor/inventory"
          />

          <StatCard
            title="Subcategories"
            value={subCategoryCount}
            description="Subcategories in inventory"
            icon={Package}
            href="/vendor/inventory"
          />

          <StatCard
            title="My Inventory"
            value={inventory.length}
            description="Parts currently registered"
            icon={Package}
            href="/vendor/inventory"
          />
        </section>

        {/* =====================================================
            MAIN CONTENT
        ====================================================== */}

        <div className="grid gap-6 lg:grid-cols-3">
          {/* ===================================================
              ONBOARDING PROGRESS
          ==================================================== */}

          <section className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#d2834b]">
                  Vendor Setup
                </p>

                <h2 className="mt-1 text-xl font-extrabold text-slate-900">
                  Registration Progress
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Complete your vendor setup to prepare your
                  shop for marketplace operations.
                </p>
              </div>

              <div className="text-right">
                <p className="text-2xl font-extrabold text-slate-900">
                  {progressPercentage}%
                </p>

                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Complete
                </p>
              </div>
            </div>

            {/* Progress Bar */}

            <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-[#d2834b] transition-all duration-500"
                style={{
                  width: `${progressPercentage}%`,
                }}
              />
            </div>

            {/* Steps */}

            <div className="mt-6 space-y-3">
              <ProgressItem
                number={1}
                title="Personal Profile"
                description="Provide your basic vendor information."
                completed={personalProfileComplete}
                href="/vendor/profile"
              />

              <ProgressItem
                number={2}
                title="Market & Shop"
                description="Select your market and configure your shop."
                completed={shopComplete}
                href="/vendor/shop"
              />

              <ProgressItem
                number={3}
                title="Categories"
                description="Ensure your inventory is assigned to product categories."
                completed={categorySetupComplete}
                href="/vendor/inventory"
              />

              <ProgressItem
                number={4}
                title="Inventory"
                description="Register the spare parts you currently have available."
                completed={inventoryComplete}
                href="/vendor/inventory"
              />
            </div>
          </section>

          {/* ===================================================
              APPROVAL CARD
          ==================================================== */}

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#d2834b]">
              Verification
            </p>

            <h2 className="mt-1 text-xl font-extrabold text-slate-900">
              Vendor Approval
            </h2>

            <div
              className={cn(
                "mt-5 rounded-2xl border p-5",
                approval.className,
              )}
            >
              <div className="flex items-center gap-3">
                <ApprovalIcon className="h-6 w-6" />

                <div>
                  <p className="text-sm font-extrabold">
                    {approval.label}
                  </p>

                  <p className="mt-0.5 text-xs opacity-80">
                    Current vendor status
                  </p>
                </div>
              </div>
            </div>

            {profile.approvalStatus?.toUpperCase() ===
              "REJECTED" &&
              profile.rejectionReason && (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-red-500">
                    Reason
                  </p>

                  <p className="mt-1 text-sm leading-5 text-red-700">
                    {profile.rejectionReason}
                  </p>
                </div>
              )}

            <div className="mt-5 flex items-start gap-3 rounded-xl bg-slate-50 p-4">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" />

              <p className="text-xs leading-5 text-slate-600">
                Your vendor approval status controls your
                eligibility for marketplace operations.
              </p>
            </div>

            {profile.approvalStatus?.toUpperCase() ===
              "PENDING" && (
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50 p-4">
                <Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />

                <p className="text-xs leading-5 text-amber-700">
                  Your registration is awaiting administrative
                  review.
                </p>
              </div>
            )}
          </section>
        </div>

        {/* =====================================================
            SHOP SUMMARY
        ====================================================== */}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#d2834b]">
                Business
              </p>

              <h2 className="mt-1 text-xl font-extrabold text-slate-900">
                Shop Summary
              </h2>
            </div>

            <Link
              href="/vendor/shop"
              className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#172033] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-slate-700"
            >
              Manage Shop
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Business Name */}

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-[#d2834b]" />

                <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  Business
                </p>
              </div>

              <p className="mt-2 truncate text-sm font-bold text-slate-800">
                {shop.businessName || "Not configured"}
              </p>
            </div>

            {/* Market */}

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#d2834b]" />

                <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  Market
                </p>
              </div>

              <p className="mt-2 truncate text-sm font-bold text-slate-800">
                {shop.market?.name || "Not selected"}
              </p>
            </div>

            {/* Lane */}

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-2">
                <Store className="h-4 w-4 text-[#d2834b]" />

                <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  Lane
                </p>
              </div>

              <p className="mt-2 truncate text-sm font-bold text-slate-800">
                {shop.lane?.name || "Not selected"}
              </p>
            </div>

            {/* Shop Number */}

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-[#d2834b]" />

                <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  Shop Number
                </p>
              </div>

              <p className="mt-2 truncate text-sm font-bold text-slate-800">
                {shop.shopNumber || "Not configured"}
              </p>
            </div>
          </div>
        </section>

        {/* =====================================================
            INVENTORY OVERVIEW
        ====================================================== */}

        <section className="grid gap-6 lg:grid-cols-3">
          {/* Inventory Card */}

          <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#d2834b]">
                  Catalogue
                </p>

                <h2 className="mt-1 text-xl font-extrabold text-slate-900">
                  My Inventory
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Manage the spare parts registered under your
                  shop.
                </p>
              </div>

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#d2834b]">
                <Package className="h-5 w-5" />
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Parts
                </p>

                <p className="mt-1 text-2xl font-extrabold text-slate-900">
                  {inventory.length}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Categories
                </p>

                <p className="mt-1 text-2xl font-extrabold text-slate-900">
                  {categoryCount}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Subcategories
                </p>

                <p className="mt-1 text-2xl font-extrabold text-slate-900">
                  {subCategoryCount}
                </p>
              </div>
            </div>

            <Link
              href="/vendor/inventory"
              className="mt-5 inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:border-orange-200 hover:bg-orange-50 hover:text-[#b9632d]"
            >
              Manage Inventory
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Quick Actions */}

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#d2834b]">
              Quick Actions
            </p>

            <h2 className="mt-1 text-xl font-extrabold text-slate-900">
              Get Started
            </h2>

            <div className="mt-5 space-y-3">
              <Link
                href="/vendor/profile"
                className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition hover:border-orange-200 hover:bg-orange-50"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-50">
                  <UserRound className="h-4 w-4 text-slate-500" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-800">
                    Update Profile
                  </p>

                  <p className="mt-0.5 text-[10px] text-slate-500">
                    Manage your personal information
                  </p>
                </div>

                <ArrowRight className="h-4 w-4 text-slate-300" />
              </Link>

              <Link
                href="/vendor/shop"
                className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition hover:border-orange-200 hover:bg-orange-50"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-50">
                  <Store className="h-4 w-4 text-slate-500" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-800">
                    Configure Shop
                  </p>

                  <p className="mt-0.5 text-[10px] text-slate-500">
                    Manage your market and shop
                  </p>
                </div>

                <ArrowRight className="h-4 w-4 text-slate-300" />
              </Link>

              <Link
                href="/vendor/inventory"
                className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition hover:border-orange-200 hover:bg-orange-50"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-50">
                  <Plus className="h-4 w-4 text-slate-500" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-800">
                    Add Inventory
                  </p>

                  <p className="mt-0.5 text-[10px] text-slate-500">
                    Register spare parts
                  </p>
                </div>

                <ArrowRight className="h-4 w-4 text-slate-300" />
              </Link>

              <Link
                href="/vendor/account"
                className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition hover:border-orange-200 hover:bg-orange-50"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-50">
                  <Settings2 className="h-4 w-4 text-slate-500" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-800">
                    Account Settings
                  </p>

                  <p className="mt-0.5 text-[10px] text-slate-500">
                    Manage your account
                  </p>
                </div>

                <ArrowRight className="h-4 w-4 text-slate-300" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}