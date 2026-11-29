'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Menu } from 'lucide-react';

import { CustomerPortalSidebar } from './CustomerPortalSidebar';
import { useAuth } from '@/context/auth-context';

interface CustomerPortalShellClientProps {
  children: React.ReactNode;
}

export default function CustomerPortalShellClient({
  children,
}: CustomerPortalShellClientProps) {
  const router = useRouter();
  const pathname = usePathname();

  const {
    user,
    isAuthenticated,
    isLoading,
  } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  /*
   * ============================================================
   * CUSTOMER PORTAL ROLE GUARD
   * ============================================================
   *
   * Only BUYER accounts are allowed inside the customer portal.
   *
   * VENDOR       → Vendor Portal
   * SUPERADMIN   → Super Admin Portal
   * MARKETADMIN  → Admin Portal
   */

  useEffect(() => {
    if (isLoading) {
      return;
    }

    /*
     * ----------------------------------------------------------
     * NOT AUTHENTICATED
     * ----------------------------------------------------------
     */

    if (!isAuthenticated) {
      const returnTo = encodeURIComponent(
        pathname || '/dashboard',
      );

      router.replace(
        `/signin?returnTo=${returnTo}`,
      );

      return;
    }

    /*
     * ----------------------------------------------------------
     * ROLE-BASED REDIRECTION
     * ----------------------------------------------------------
     */

    const role = user?.role;

    if (role === 'VENDOR') {
      router.replace('/vendor');
      return;
    }

    if (
      role === 'SUPERADMIN' ||
      role === 'MARKETADMIN'
    ) {
      router.replace('/admin');
      return;
    }

    /*
     * ----------------------------------------------------------
     * INVALID CUSTOMER PORTAL ROLE
     * ----------------------------------------------------------
     *
     * Only BUYER accounts are permitted inside the
     * customer portal.
     */

    if (role !== 'BUYER') {
      router.replace('/');
    }
  }, [
    isLoading,
    isAuthenticated,
    user?.role,
    pathname,
    router,
  ]);

  /*
   * ============================================================
   * LOADING / REDIRECT STATE
   * ============================================================
   *
   * Prevent customer content from flashing before the
   * authentication and role checks have completed.
   */

  if (
    isLoading ||
    !isAuthenticated ||
    user?.role !== 'BUYER'
  ) {
    return (
      <div className="min-h-[calc(100vh-68px)] flex items-center justify-center bg-[#f5f7fa]">
        <div className="flex flex-col items-center gap-3">

          {/* Loading spinner */}
          <div className="h-7 w-7 rounded-full border-2 border-slate-200 border-t-[#d2834b] animate-spin" />

          {/* Loading message */}
          <p className="text-sm font-medium text-slate-500">
            Loading portal...
          </p>

        </div>
      </div>
    );
  }

  /*
   * ============================================================
   * CUSTOMER PORTAL
   * ============================================================
   */

  return (
    <div className="flex min-h-[calc(100vh-68px)]">

      {/* ========================================================
          CUSTOMER PORTAL SIDEBAR
      ======================================================== */}

      <CustomerPortalSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* ========================================================
          MAIN CONTENT AREA
      ======================================================== */}

      <main className="min-w-0 flex-1 bg-[#f5f7fa]">

        {/* ======================================================
            MOBILE SIDEBAR TRIGGER
        ====================================================== */}

        <div className="flex items-center border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50"
            aria-label="Open customer menu"
            aria-expanded={sidebarOpen}
          >
            <Menu className="h-5 w-5" />
            <span>Menu</span>
          </button>
        </div>

        {/* ======================================================
            PAGE CONTENT
        ====================================================== */}

        <div className="mx-auto w-full max-w-[1440px] p-4 sm:p-6 lg:p-8">
          {children}
        </div>

      </main>

    </div>
  );
}