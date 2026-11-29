"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LogOut,
  X,
  ShieldCheck,
  UserRound,
  Store,
  ChevronRight,
  LayoutDashboard,
  Package,
  Settings2,
  ShoppingBag,
  CreditCard,
  Bell,
  MessageSquare,
  FileBarChart,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/auth-context";

/* =========================================================
   VENDOR NAVIGATION
========================================================= */

const vendorNavItems = [
  {
    title: "Dashboard",
    href: "/vendor",
    icon: LayoutDashboard,
  },
  {
    title: "Profile",
    href: "/vendor/profile",
    icon: UserRound,
  },
  {
    title: "Market & Shop",
    href: "/vendor/shop",
    icon: Store,
  },
  {
    title: "My Inventory",
    href: "/vendor/inventory",
    icon: Package,
  },
  {
    title: "Orders",
    href: "/vendor/orders",
    icon: ShoppingBag,
  },
  {
    title: "Payments",
    href: "/vendor/payments",
    icon: CreditCard,
  },
  {
    title: "Notifications",
    href: "/vendor/notifications",
    icon: Bell,
  },
  {
    title: "Messages",
    href: "/vendor/messages",
    icon: MessageSquare,
  },
  {
    title: "Account Settings",
    href: "/vendor/account",
    icon: Settings2,
  },
  {
    title: "Reports",
    href: "/vendor/reports",
    icon: FileBarChart,
  },
];

/* =========================================================
   TYPES
========================================================= */

interface VendorSidebarNavClientProps {
  initialUser: {
    id: string;
    email: string;
    role: string;
    firstName?: string;
    lastName?: string;
  } | null;

  isOpen: boolean;
  onClose: () => void;
}

/* =========================================================
   COMPONENT
========================================================= */

export function VendorSidebarNavClient({
  initialUser,
  isOpen,
  onClose,
}: VendorSidebarNavClientProps) {
  const pathname = usePathname();
  const { logout } = useAuth();

  /* =======================================================
     DISPLAY NAME
  ======================================================= */

  const displayName = initialUser?.firstName
    ? `${initialUser.firstName} ${initialUser.lastName || ""}`.trim()
    : "Vendor Account";

  /* =======================================================
     ACTIVE ROUTE
  ======================================================= */

  const currentPath = pathname.toLowerCase();

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <>
      {/* =========================================================
          SIDEBAR
      ========================================================= */}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-[55] flex w-[256px] flex-col",
          "border-r border-slate-200 bg-white",
          "shadow-[8px_0_30px_rgba(15,23,42,0.05)]",
          "transition-transform duration-300 ease-out",
          "lg:sticky lg:top-0 lg:h-[calc(100vh-68px)] lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {/* =======================================================
            SIDEBAR BRAND
        ======================================================== */}

        <div className="border-b border-slate-200 bg-white px-5 py-5">
          <div className="flex items-center gap-3">
            {/* Brand Icon */}

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#172033] shadow-sm">
              <Store className="h-5 w-5 text-white" />
            </div>

            {/* Brand Text */}

            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold tracking-tight text-slate-900">
                MotoPartng
              </p>

              <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-[#d2834b]">
                Vendor Portal
              </p>
            </div>

            {/* =================================================
                MOBILE CLOSE BUTTON
            ================================================== */}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close vendor navigation"
              className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* =======================================================
            NAVIGATION
        ======================================================== */}

        <div className="flex-1 overflow-y-auto px-3 py-6">
          {/* Navigation Heading */}

          <div className="mb-3 px-3">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
              Vendor Menu
            </p>
          </div>

          {/* Navigation Items */}

          <nav className="space-y-1.5">
            {vendorNavItems.map((item) => {
              const Icon = item.icon;

              /*
               * Dashboard must only be active on exactly /vendor.
               *
               * For all other routes, nested paths should also
               * activate the corresponding navigation item.
               */

              const itemPath = item.href.toLowerCase();

              const isActive =
                currentPath === itemPath ||
                (itemPath !== "/vendor" &&
                  currentPath.startsWith(`${itemPath}/`));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={cn(
                    "group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-200",

                    isActive
                      ? "bg-orange-50 text-[#c56f36] shadow-sm ring-1 ring-orange-100"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                  )}
                >
                  {/* =================================================
                      NAVIGATION ICON
                  ================================================== */}

                  <div
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-all",

                      isActive
                        ? "bg-white text-[#d2834b] shadow-sm ring-1 ring-orange-100"
                        : "bg-slate-50 text-slate-400 group-hover:bg-white group-hover:text-slate-600",
                    )}
                  >
                    <Icon className="h-[18px] w-[18px]" />
                  </div>

                  {/* =================================================
                      NAVIGATION LABEL
                  ================================================== */}

                  <div className="min-w-0 flex-1">
                    <p
                      className={cn(
                        "truncate text-[11px] font-extrabold uppercase tracking-[0.06em]",

                        isActive
                          ? "text-[#b9632d]"
                          : "text-slate-600 group-hover:text-slate-900",
                      )}
                    >
                      {item.title}
                    </p>
                  </div>

                  {/* =================================================
                      ACTIVE INDICATOR
                  ================================================== */}

                  {isActive && (
                    <ChevronRight className="h-4 w-4 shrink-0 text-[#d2834b]" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* =======================================================
            ACCOUNT AREA
        ======================================================== */}

        <div className="border-t border-slate-200 bg-slate-50/70 p-3">
          {/* =====================================================
              USER ACCOUNT CARD
          ====================================================== */}

          <div className="mb-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
            <div className="flex items-center gap-3">
              {/* User Icon */}

              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 ring-1 ring-slate-200">
                <UserRound className="h-4 w-4 text-slate-500" />
              </div>

              {/* User Information */}

              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-extrabold text-slate-800">
                  {displayName}
                </p>

                <p className="mt-0.5 truncate text-[10px] font-medium text-slate-500">
                  {initialUser?.email || "Active Session"}
                </p>
              </div>

              {/* Verified Session Icon */}

              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500" />
            </div>

            {/* Account Type */}


          </div>

          {/* =====================================================
              SIGN OUT BUTTON
          ====================================================== */}

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              logout();
              onClose();
            }}
            className="group h-10 w-full justify-start gap-3 rounded-xl border border-slate-200 bg-white px-3 text-[11px] font-extrabold uppercase tracking-[0.06em] text-slate-600 shadow-sm transition hover:border-red-100 hover:bg-red-50 hover:text-red-600"
          >
            {/* Logout Icon Container */}

            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-50 transition group-hover:bg-white">
              <LogOut className="h-4 w-4" />
            </div>

            {/* Logout Label */}

            <span>Sign out</span>
          </Button>
        </div>
      </aside>

      {/* =========================================================
          MOBILE OVERLAY
      ========================================================= */}

      {isOpen && (
        <div
          className="fixed inset-0 z-[50] bg-slate-950/40 backdrop-blur-[2px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
    </>
  );
}
