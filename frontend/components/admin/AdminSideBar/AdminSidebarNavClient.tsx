"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BarChart3,
  Bell,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  CreditCard,
  FileBarChart,
  LogOut,
  MessageSquare,
  Package,
  Settings,
  ShieldCheck,
  Store,
  Users,
  X,
} from "lucide-react";

import { useAuth } from "@/context/auth-context";

interface AdminUser {
  id: string;
  email: string;
  role: string;
  firstName?: string;
  lastName?: string;
}

interface AdminSidebarNavClientProps {
  initialUser: AdminUser | null;
  isOpen?: boolean;
  onClose?: () => void;
}

function isRouteActive(pathname: string, href: string) {
  if (href === "/admin") {
    return pathname === "/admin";
  }

  return (
    pathname === href ||
    pathname.startsWith(`${href}/`)
  );
}

export function AdminSidebarNavClient({
  initialUser,
  isOpen = false,
  onClose,
}: AdminSidebarNavClientProps) {
  const pathname = usePathname();
  const { logout } = useAuth();

  const role = initialUser?.role?.toUpperCase();

  const isSuperAdmin = role === "SUPERADMIN";
  const isMarketAdmin = role === "MARKETADMIN";

  /*
   * ============================================================
   * EXPANDABLE GROUP STATE
   * ============================================================
   */

  const vendorsActive =
    isRouteActive(pathname, "/admin/vendors") ||
    isRouteActive(pathname, "/admin/featured");

  const ordersActive =
    isRouteActive(pathname, "/admin/orders") ||
    isRouteActive(pathname, "/admin/special-orders");

  const [vendorsOpen, setVendorsOpen] = useState(vendorsActive);
  const [ordersOpen, setOrdersOpen] = useState(ordersActive);

  /*
   * Keep the appropriate group open whenever the current route
   * changes.
   */
  useEffect(() => {
    if (vendorsActive) {
      setVendorsOpen(true);
    }

    if (ordersActive) {
      setOrdersOpen(true);
    }
  }, [vendorsActive, ordersActive]);

  /*
   * ============================================================
   * LOGOUT
   * ============================================================
   */

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      onClose?.();
    }
  };

  /*
   * ============================================================
   * ROLE LABEL
   * ============================================================
   */

  const roleLabel = isSuperAdmin
    ? "Super Admin"
    : isMarketAdmin
      ? "Market Admin"
      : "Admin";

  /*
   * ============================================================
   * COMMON LINK STYLES
   * ============================================================
   */

  const getLinkClasses = (active: boolean) =>
    [
      "group flex w-full items-center gap-3 rounded-xl px-3 py-2.5",
      "text-sm font-semibold transition-all",
      active
        ? "bg-orange-50 text-[#c56f36] ring-1 ring-orange-100"
        : "text-slate-600 hover:bg-slate-50 hover:text-[#172033]",
    ].join(" ");

  const getIconClasses = (active: boolean) =>
    [
      "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition",
      active
        ? "bg-white text-[#d2834b] shadow-sm ring-1 ring-orange-100"
        : "bg-slate-50 text-slate-500 group-hover:bg-white group-hover:text-[#172033]",
    ].join(" ");

  /*
   * ============================================================
   * MARKET ADMIN NAVIGATION
   *
   * Market Admin accounts retain their restricted navigation.
   * Super Admin gets the complete administration menu below.
   * ============================================================
   */

  if (isMarketAdmin) {
    const marketAdminItems = [
      {
        title: "Markets",
        href: "/admin/markets",
        icon: Store,
      },
      {
        title: "Market Admin",
        href: "/admin/market_admin",
        icon: Users,
      },
      {
        title: "Settings",
        href: "/admin/setting",
        icon: Settings,
      },
    ];

    return (
      <>
        {/* Mobile overlay */}
        {isOpen && (
          <button
            type="button"
            aria-label="Close admin navigation"
            onClick={onClose}
            className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[1px] lg:hidden"
          />
        )}

        <aside
          className={[
            "fixed inset-y-0 left-0 z-50 flex w-72 flex-col",
            "border-r border-slate-200 bg-white shadow-sm",
            "transition-transform duration-200 ease-out",
            "lg:sticky lg:top-[68px] lg:z-40 lg:h-[calc(100vh-68px)] lg:translate-x-0",
            isOpen
              ? "translate-x-0"
              : "-translate-x-full",
          ].join(" ")}
        >
          {/* Mobile heading */}
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4 lg:hidden">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-slate-400">
                Administration
              </p>

              <p className="text-sm font-extrabold text-[#172033]">
                Admin Menu
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close admin navigation"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Desktop heading */}
          <div className="hidden border-b border-slate-100 px-5 py-5 lg:block">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-slate-400">
              Administration
            </p>

            <p className="mt-1 text-sm font-extrabold text-[#172033]">
              Admin Menu
            </p>
          </div>

          {/* Navigation */}
          <nav className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
            <div className="space-y-1.5">
              {marketAdminItems.map((item) => {
                const Icon = item.icon;
                const active = isRouteActive(
                  pathname,
                  item.href,
                );

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    className={getLinkClasses(active)}
                  >
                    <span className={getIconClasses(active)}>
                      <Icon className="h-4 w-4" />
                    </span>

                    <span className="min-w-0 flex-1 truncate">
                      {item.title}
                    </span>

                    <ChevronRight
                      className={[
                        "h-4 w-4 shrink-0 transition",
                        active
                          ? "text-[#d2834b]"
                          : "text-slate-300 group-hover:text-slate-500",
                      ].join(" ")}
                    />
                  </Link>
                );
              })}
            </div>
          </nav>

          {/* Account */}
          <div className="border-t border-slate-100 bg-slate-50/70 p-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
                  <ShieldCheck className="h-5 w-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-400">
                    Account Type
                  </p>

                  <p className="truncate text-sm font-extrabold text-[#172033]">
                    {roleLabel}
                  </p>
                </div>
              </div>

              <div className="my-3 h-px bg-slate-100" />

              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-bold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          </div>
        </aside>
      </>
    );
  }

  /*
   * ============================================================
   * SUPER ADMIN NAVIGATION
   * ============================================================
   */

  if (!isSuperAdmin) {
    return null;
  }

  return (
    <>
      {/* ========================================================
          MOBILE OVERLAY
      ======================================================== */}

      {isOpen && (
        <button
          type="button"
          aria-label="Close admin navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[1px] lg:hidden"
        />
      )}

      <aside
        className={[
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col",
          "border-r border-slate-200 bg-white shadow-sm",
          "transition-transform duration-200 ease-out",
          "lg:sticky lg:top-[68px] lg:z-40 lg:h-[calc(100vh-68px)] lg:translate-x-0",
          isOpen
            ? "translate-x-0"
            : "-translate-x-full",
        ].join(" ")}
      >
        {/* ======================================================
            MOBILE HEADING
        ====================================================== */}

        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4 lg:hidden">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-slate-400">
              Administration
            </p>

            <p className="text-sm font-extrabold text-[#172033]">
              Admin Menu
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin navigation"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* ======================================================
            DESKTOP HEADING
        ====================================================== */}

        <div className="hidden border-b border-slate-100 px-5 py-5 lg:block">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-slate-400">
            Administration
          </p>

          <p className="mt-1 text-sm font-extrabold text-[#172033]">
            Admin Menu
          </p>
        </div>

        {/* ======================================================
            NAVIGATION
        ====================================================== */}

        <nav className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
          <div className="space-y-1.5">

            {/* --------------------------------------------------
                OVERVIEW
            -------------------------------------------------- */}

            <Link
              href="/admin"
              onClick={onClose}
              className={getLinkClasses(
                pathname === "/admin",
              )}
            >
              <span
                className={getIconClasses(
                  pathname === "/admin",
                )}
              >
                <BarChart3 className="h-4 w-4" />
              </span>

              <span className="min-w-0 flex-1 truncate">
                Overview
              </span>

              <ChevronRight
                className={[
                  "h-4 w-4 shrink-0",
                  pathname === "/admin"
                    ? "text-[#d2834b]"
                    : "text-slate-300 group-hover:text-slate-500",
                ].join(" ")}
              />
            </Link>

            {/* --------------------------------------------------
                MARKETS
            -------------------------------------------------- */}

            <Link
              href="/admin/markets"
              onClick={onClose}
              className={getLinkClasses(
                isRouteActive(pathname, "/admin/markets"),
              )}
            >
              <span
                className={getIconClasses(
                  isRouteActive(pathname, "/admin/markets"),
                )}
              >
                <Store className="h-4 w-4" />
              </span>

              <span className="min-w-0 flex-1 truncate">
                Markets
              </span>

              <ChevronRight
                className={[
                  "h-4 w-4 shrink-0",
                  isRouteActive(pathname, "/admin/markets")
                    ? "text-[#d2834b]"
                    : "text-slate-300 group-hover:text-slate-500",
                ].join(" ")}
              />
            </Link>

            {/* --------------------------------------------------
                MARKET ADMIN
            -------------------------------------------------- */}

            <Link
              href="/admin/market_admin"
              onClick={onClose}
              className={getLinkClasses(
                isRouteActive(pathname, "/admin/market_admin"),
              )}
            >
              <span
                className={getIconClasses(
                  isRouteActive(
                    pathname,
                    "/admin/market_admin",
                  ),
                )}
              >
                <Users className="h-4 w-4" />
              </span>

              <span className="min-w-0 flex-1 truncate">
                Market Admin
              </span>

              <ChevronRight
                className={[
                  "h-4 w-4 shrink-0",
                  isRouteActive(
                    pathname,
                    "/admin/market_admin",
                  )
                    ? "text-[#d2834b]"
                    : "text-slate-300 group-hover:text-slate-500",
                ].join(" ")}
              />
            </Link>

            {/* --------------------------------------------------
                VENDORS GROUP
            -------------------------------------------------- */}

            <div>
              <button
                type="button"
                onClick={() =>
                  setVendorsOpen((current) => !current)
                }
                className={getLinkClasses(vendorsActive)}
              >
                <span
                  className={getIconClasses(vendorsActive)}
                >
                  <ClipboardList className="h-4 w-4" />
                </span>

                <span className="min-w-0 flex-1 text-left">
                  Vendors
                </span>

                <ChevronDown
                  className={[
                    "h-4 w-4 shrink-0 transition-transform",
                    vendorsOpen
                      ? "rotate-180 text-[#d2834b]"
                      : "text-slate-300",
                  ].join(" ")}
                />
              </button>

              {vendorsOpen && (
                <div className="ml-5 mt-1 space-y-1 border-l border-slate-200 pl-3">
                  <Link
                    href="/admin/vendors"
                    onClick={onClose}
                    className={[
                      "group flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition",
                      isRouteActive(
                        pathname,
                        "/admin/vendors",
                      )
                        ? "bg-orange-50 text-[#c56f36]"
                        : "text-slate-500 hover:bg-slate-50 hover:text-[#172033]",
                    ].join(" ")}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-current opacity-60" />
                    Vendor Reviews
                  </Link>

                  <Link
                    href="/admin/featured"
                    onClick={onClose}
                    className={[
                      "group flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition",
                      isRouteActive(
                        pathname,
                        "/admin/featured",
                      )
                        ? "bg-orange-50 text-[#c56f36]"
                        : "text-slate-500 hover:bg-slate-50 hover:text-[#172033]",
                    ].join(" ")}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-current opacity-60" />
                    Featured Vendors
                  </Link>
                </div>
              )}
            </div>

            {/* --------------------------------------------------
                PRODUCTS
            -------------------------------------------------- */}

            <Link
              href="/admin/products"
              onClick={onClose}
              className={getLinkClasses(
                isRouteActive(pathname, "/admin/products"),
              )}
            >
              <span
                className={getIconClasses(
                  isRouteActive(pathname, "/admin/products"),
                )}
              >
                <Package className="h-4 w-4" />
              </span>

              <span className="min-w-0 flex-1 truncate">
                Products
              </span>

              <ChevronRight
                className={[
                  "h-4 w-4 shrink-0",
                  isRouteActive(pathname, "/admin/products")
                    ? "text-[#d2834b]"
                    : "text-slate-300 group-hover:text-slate-500",
                ].join(" ")}
              />
            </Link>

            {/* --------------------------------------------------
                ORDERS GROUP
            -------------------------------------------------- */}

            <div>
              <button
                type="button"
                onClick={() =>
                  setOrdersOpen((current) => !current)
                }
                className={getLinkClasses(ordersActive)}
              >
                <span
                  className={getIconClasses(ordersActive)}
                >
                  <ClipboardList className="h-4 w-4" />
                </span>

                <span className="min-w-0 flex-1 text-left">
                  Orders
                </span>

                <ChevronDown
                  className={[
                    "h-4 w-4 shrink-0 transition-transform",
                    ordersOpen
                      ? "rotate-180 text-[#d2834b]"
                      : "text-slate-300",
                  ].join(" ")}
                />
              </button>

              {ordersOpen && (
                <div className="ml-5 mt-1 space-y-1 border-l border-slate-200 pl-3">
                  <Link
                    href="/admin/orders/regular"
                    onClick={onClose}
                    className={[
                      "group flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition",
                      isRouteActive(
                        pathname,
                        "/admin/orders/regular",
                      )
                        ? "bg-orange-50 text-[#c56f36]"
                        : "text-slate-500 hover:bg-slate-50 hover:text-[#172033]",
                    ].join(" ")}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-current opacity-60" />
                    Regular Orders
                  </Link>

                  <Link
                    href="/admin/special-orders"
                    onClick={onClose}
                    className={[
                      "group flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition",
                      isRouteActive(
                        pathname,
                        "/admin/special-orders",
                      )
                        ? "bg-orange-50 text-[#c56f36]"
                        : "text-slate-500 hover:bg-slate-50 hover:text-[#172033]",
                    ].join(" ")}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-current opacity-60" />
                    Special Orders
                  </Link>
                </div>
              )}
            </div>

            {/* --------------------------------------------------
                PAYMENTS
            -------------------------------------------------- */}

            <Link
              href="/admin/payments"
              onClick={onClose}
              className={getLinkClasses(
                isRouteActive(pathname, "/admin/payments"),
              )}
            >
              <span
                className={getIconClasses(
                  isRouteActive(pathname, "/admin/payments"),
                )}
              >
                <CreditCard className="h-4 w-4" />
              </span>

              <span className="min-w-0 flex-1 truncate">
                Payments
              </span>

              <ChevronRight
                className={[
                  "h-4 w-4 shrink-0",
                  isRouteActive(pathname, "/admin/payments")
                    ? "text-[#d2834b]"
                    : "text-slate-300 group-hover:text-slate-500",
                ].join(" ")}
              />
            </Link>

            {/* --------------------------------------------------
                FEEDBACK
            -------------------------------------------------- */}

            <Link
              href="/admin/feedbacks"
              onClick={onClose}
              className={getLinkClasses(
                isRouteActive(pathname, "/admin/feedbacks"),
              )}
            >
              <span
                className={getIconClasses(
                  isRouteActive(pathname, "/admin/feedbacks"),
                )}
              >
                <MessageSquare className="h-4 w-4" />
              </span>

              <span className="min-w-0 flex-1 truncate">
                Feedback
              </span>

              <ChevronRight
                className={[
                  "h-4 w-4 shrink-0",
                  isRouteActive(pathname, "/admin/feedbacks")
                    ? "text-[#d2834b]"
                    : "text-slate-300 group-hover:text-slate-500",
                ].join(" ")}
              />
            </Link>

            {/* --------------------------------------------------
                MESSAGES
            -------------------------------------------------- */}

            <Link
              href="/admin/messages"
              onClick={onClose}
              className={getLinkClasses(
                isRouteActive(pathname, "/admin/messages"),
              )}
            >
              <span
                className={getIconClasses(
                  isRouteActive(pathname, "/admin/messages"),
                )}
              >
                <MessageSquare className="h-4 w-4" />
              </span>

              <span className="min-w-0 flex-1 truncate">
                Messages
              </span>

              <ChevronRight
                className={[
                  "h-4 w-4 shrink-0",
                  isRouteActive(pathname, "/admin/messages")
                    ? "text-[#d2834b]"
                    : "text-slate-300 group-hover:text-slate-500",
                ].join(" ")}
              />
            </Link>

            {/* --------------------------------------------------
                NOTIFICATIONS
            -------------------------------------------------- */}

            <Link
              href="/admin/notifications"
              onClick={onClose}
              className={getLinkClasses(
                isRouteActive(
                  pathname,
                  "/admin/notifications",
                ),
              )}
            >
              <span
                className={getIconClasses(
                  isRouteActive(
                    pathname,
                    "/admin/notifications",
                  ),
                )}
              >
                <Bell className="h-4 w-4" />
              </span>

              <span className="min-w-0 flex-1 truncate">
                Notifications
              </span>

              <ChevronRight
                className={[
                  "h-4 w-4 shrink-0",
                  isRouteActive(
                    pathname,
                    "/admin/notifications",
                  )
                    ? "text-[#d2834b]"
                    : "text-slate-300 group-hover:text-slate-500",
                ].join(" ")}
              />
            </Link>

            {/* --------------------------------------------------
                USERS
            -------------------------------------------------- */}

            <Link
              href="/admin/users"
              onClick={onClose}
              className={getLinkClasses(
                isRouteActive(pathname, "/admin/users"),
              )}
            >
              <span
                className={getIconClasses(
                  isRouteActive(pathname, "/admin/users"),
                )}
              >
                <Users className="h-4 w-4" />
              </span>

              <span className="min-w-0 flex-1 truncate">
                Users
              </span>

              <ChevronRight
                className={[
                  "h-4 w-4 shrink-0",
                  isRouteActive(pathname, "/admin/users")
                    ? "text-[#d2834b]"
                    : "text-slate-300 group-hover:text-slate-500",
                ].join(" ")}
              />
            </Link>

            {/* --------------------------------------------------
                SETTINGS
            -------------------------------------------------- */}

            <Link
              href="/admin/setting"
              onClick={onClose}
              className={getLinkClasses(
                isRouteActive(pathname, "/admin/setting"),
              )}
            >
              <span
                className={getIconClasses(
                  isRouteActive(pathname, "/admin/setting"),
                )}
              >
                <Settings className="h-4 w-4" />
              </span>

              <span className="min-w-0 flex-1 truncate">
                Settings
              </span>

              <ChevronRight
                className={[
                  "h-4 w-4 shrink-0",
                  isRouteActive(pathname, "/admin/setting")
                    ? "text-[#d2834b]"
                    : "text-slate-300 group-hover:text-slate-500",
                ].join(" ")}
              />
            </Link>

            {/* --------------------------------------------------
                REPORTS
            -------------------------------------------------- */}

            <Link
              href="/admin/reports"
              onClick={onClose}
              className={getLinkClasses(
                isRouteActive(pathname, "/admin/reports"),
              )}
            >
              <span
                className={getIconClasses(
                  isRouteActive(pathname, "/admin/reports"),
                )}
              >
                <FileBarChart className="h-4 w-4" />
              </span>

              <span className="min-w-0 flex-1 truncate">
                Reports
              </span>

              <ChevronRight
                className={[
                  "h-4 w-4 shrink-0",
                  isRouteActive(pathname, "/admin/reports")
                    ? "text-[#d2834b]"
                    : "text-slate-300 group-hover:text-slate-500",
                ].join(" ")}
              />
            </Link>

          </div>
        </nav>

        {/* ======================================================
            ACCOUNT SECTION
        ====================================================== */}

        <div className="border-t border-slate-100 bg-slate-50/70 p-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">




            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-bold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
