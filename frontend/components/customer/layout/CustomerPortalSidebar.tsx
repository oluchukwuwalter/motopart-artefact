'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import {
  Bell,
  ChevronDown,
  ChevronRight,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Mail,
  Package,
  Settings,
  ShoppingBag,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import { useAuth } from '@/context/auth-context';

interface CustomerPortalSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CustomerPortalSidebar({
  isOpen,
  onClose,
}: CustomerPortalSidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const [ordersExpanded, setOrdersExpanded] = useState(
    pathname.startsWith('/orders'),
  );

  /*
   * Automatically expand My Orders when the customer
   * is anywhere inside the orders section.
   */
  useEffect(() => {
    if (pathname.startsWith('/orders')) {
      setOrdersExpanded(true);
    }
  }, [pathname]);

  /*
   * Resolve the customer display name.
   */
  const displayName =
    user?.name ||
    [user?.firstName, user?.lastName]
      .filter(Boolean)
      .join(' ') ||
    user?.email?.split('@')[0] ||
    'Customer';

  /*
   * Determine whether a navigation item is active.
   */
  const isActive = (href: string) =>
    pathname === href ||
    pathname.startsWith(`${href}/`);

  /*
   * Handle logout from the sidebar.
   */
  const handleLogout = async () => {
    try {
      await logout();
      onClose();
    } catch (error) {
      console.error('Customer logout failed:', error);
    }
  };

  return (
    <>
      {/* =========================================================
          CUSTOMER PORTAL SIDEBAR
      ========================================================= */}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-[55] flex w-[294px] flex-col',
          'border-r border-slate-200 bg-white',
          'shadow-[8px_0_30px_rgba(15,23,42,0.05)]',
          'transition-transform duration-300 ease-out',
          'lg:sticky lg:top-0',
          'lg:h-[calc(100vh-68px)]',
          'lg:translate-x-0',
          isOpen
            ? 'translate-x-0'
            : '-translate-x-full',
        )}
      >

        {/* =======================================================
            CUSTOMER IDENTITY
        ======================================================== */}

        <div className="shrink-0 border-b border-slate-100 bg-white px-5 py-6">
          <div className="flex items-center gap-3">

            {/* Customer avatar */}

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#d2834b] text-white">
              <UserRound className="h-[21px] w-[21px]" />
            </div>

            {/* Customer information */}

            <div className="min-w-0 flex-1">

              <p className="truncate text-sm font-bold text-slate-900">
                {displayName}
              </p>

              <p className="mt-0.5 truncate text-xs text-slate-500">
                {user?.email || 'Customer Account'}
              </p>

            </div>

            {/* Mobile close button */}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close customer navigation"
              className="ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>

          </div>
        </div>

        {/* =======================================================
            CUSTOMER NAVIGATION
        ======================================================== */}

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6">

          <nav className="space-y-1">

            {/* =================================================
                OVERVIEW
            ================================================= */}

            <Link
              href="/dashboard"
              onClick={onClose}
              className={cn(
                'flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-colors',
                isActive('/dashboard')
                  ? 'bg-orange-50 font-bold text-[#b96d38]'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
              )}
            >
              <LayoutDashboard className="h-[18px] w-[18px]" />

              <span>
                Overview
              </span>

              {isActive('/dashboard') && (
                <ChevronRight className="ml-auto h-4 w-4" />
              )}
            </Link>

            {/* =================================================
                PROFILE
            ================================================= */}

            <Link
              href="/profile"
              onClick={onClose}
              className={cn(
                'flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-colors',
                isActive('/profile')
                  ? 'bg-orange-50 font-bold text-[#b96d38]'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
              )}
            >
              <UserRound className="h-[18px] w-[18px]" />

              <span>
                Profile
              </span>

              {isActive('/profile') && (
                <ChevronRight className="ml-auto h-4 w-4" />
              )}
            </Link>

            {/* =================================================
                MY ORDERS
            ================================================= */}

            <button
              type="button"
              onClick={() =>
                setOrdersExpanded(
                  (current) => !current,
                )
              }
              className={cn(
                'w-full flex items-center justify-between rounded-xl px-4 py-3 text-sm transition-colors',
                pathname.startsWith('/orders')
                  ? 'text-[#b96d38]'
                  : 'text-slate-700 hover:bg-slate-50',
              )}
            >
              <span className="flex items-center gap-3">

                <ShoppingBag className="h-[18px] w-[18px]" />

                <span className="font-semibold">
                  My Orders
                </span>

              </span>

              {ordersExpanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </button>

            {/* Order submenu */}

            {ordersExpanded && (
              <div className="ml-7 space-y-1 border-l border-slate-200 pl-4">

                {/* =================================================
                    REGULAR ORDERS
                ================================================= */}

                <Link
                  href="/orders/regular"
                  onClick={onClose}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                    isActive('/orders/regular')
                      ? 'bg-orange-50 font-bold text-[#b96d38]'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                  )}
                >
                  <Package className="h-4 w-4" />

                  <span>
                    Regular Orders
                  </span>

                  {isActive('/orders/regular') && (
                    <ChevronRight className="ml-auto h-4 w-4" />
                  )}
                </Link>

                {/* =================================================
                    SPECIAL ORDERS
                ================================================= */}

                <Link
                  href="/orders/special"
                  onClick={onClose}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                    isActive('/orders/special')
                      ? 'bg-orange-50 font-bold text-[#b96d38]'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                  )}
                >
                  <Sparkles className="h-4 w-4" />

                  <span>
                    Special Orders
                  </span>

                  {isActive('/orders/special') && (
                    <ChevronRight className="ml-auto h-4 w-4" />
                  )}
                </Link>

              </div>
            )}

            {/* =================================================
                MESSAGES
            ================================================= */}

            <Link
              href="/messages"
              onClick={onClose}
              className={cn(
                'flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-colors',
                isActive('/messages')
                  ? 'bg-orange-50 font-bold text-[#b96d38]'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
              )}
            >
              <Mail className="h-[18px] w-[18px]" />

              <span>
                Messages
              </span>

              {isActive('/messages') && (
                <ChevronRight className="ml-auto h-4 w-4" />
              )}
            </Link>

            {/* =================================================
                NOTIFICATIONS
            ================================================= */}

            <Link
              href="/notifications"
              onClick={onClose}
              className={cn(
                'flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-colors',
                isActive('/notifications')
                  ? 'bg-orange-50 font-bold text-[#b96d38]'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
              )}
            >
              <Bell className="h-[18px] w-[18px]" />

              <span>
                Notifications
              </span>

              {isActive('/notifications') && (
                <ChevronRight className="ml-auto h-4 w-4" />
              )}
            </Link>

            {/* =================================================
                PAYMENTS
            ================================================= */}

            <Link
              href="/payments"
              onClick={onClose}
              className={cn(
                'flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-colors',
                isActive('/payments')
                  ? 'bg-orange-50 font-bold text-[#b96d38]'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
              )}
            >
              <CreditCard className="h-[18px] w-[18px]" />

              <span>
                Payments
              </span>

              {isActive('/payments') && (
                <ChevronRight className="ml-auto h-4 w-4" />
              )}
            </Link>

            {/* =================================================
                ACCOUNT SETTINGS
            ================================================= */}

            <Link
              href="/account-settings"
              onClick={onClose}
              className={cn(
                'flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-colors',
                isActive('/account-settings')
                  ? 'bg-orange-50 font-bold text-[#b96d38]'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
              )}
            >
              <Settings className="h-[18px] w-[18px]" />

              <span>
                Account Settings
              </span>

              {isActive('/account-settings') && (
                <ChevronRight className="ml-auto h-4 w-4" />
              )}
            </Link>

          </nav>

        </div>

        {/* =======================================================
            LOGOUT
        ======================================================== */}

        <div className="shrink-0 border-t border-slate-200 bg-white p-4">

          <button
            type="button"
            onClick={handleLogout}
            className="group flex h-11 w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 shadow-sm transition-colors hover:border-red-100 hover:bg-red-50 hover:text-red-600"
          >

            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-50 transition-colors group-hover:bg-white">
              <LogOut className="h-4 w-4" />
            </div>

            <span>
              Logout
            </span>

          </button>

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