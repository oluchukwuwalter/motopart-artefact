"use client";

import Link from "next/link";

import {
  Home,
  Menu,
  Store,
  X,
} from "lucide-react";

interface VendorTopNavbarProps {
  onMenuClick?: () => void;
  sidebarOpen?: boolean;
}

export default function VendorTopNavbar({
  onMenuClick,
  sidebarOpen = false,
}: VendorTopNavbarProps) {
  return (
    <header className="sticky top-0 z-[60] border-b border-slate-700/70 bg-[#172033] text-white shadow-lg">
      <div className="flex h-[68px] items-center justify-between px-4 lg:px-8">

        {/* ==================================================
            LEFT: BRAND + MOBILE MENU
        =================================================== */}
        <div className="flex items-center gap-3">

          {onMenuClick && (
            <button
              type="button"
              onClick={onMenuClick}
              aria-label={
                sidebarOpen
                  ? "Close vendor navigation"
                  : "Open vendor navigation"
              }
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-200 transition hover:bg-white/10 hover:text-white lg:hidden"
            >
              {sidebarOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          )}

          <Link
            href="/"
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#d2834b] shadow-md">
              <Store className="h-5 w-5 text-white" />
            </div>

            <div>
              <p className="text-sm font-extrabold tracking-tight text-white">
                MotoPartng
              </p>

              <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-slate-300">
                Vendor Workspace
              </p>
            </div>
          </Link>
        </div>

        {/* ==================================================
            RIGHT NAVIGATION
        =================================================== */}
        <div className="flex items-center gap-2 sm:gap-4">

          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/10 hover:text-white"
          >
            <Home className="h-4 w-4" />

            <span className="hidden sm:inline">
              Home
            </span>
          </Link>

          <div className="hidden h-7 w-px bg-slate-600 sm:block" />

          <div className="flex items-center gap-2 rounded-xl border border-slate-600/70 bg-white/5 px-3 py-1.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#d2834b]/20 ring-1 ring-[#d2834b]/40">
              <Store className="h-4 w-4 text-[#f0a36d]" />
            </div>

            <div className="hidden sm:block">
              <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-400">
                Account
              </p>

              <p className="text-xs font-bold text-white">
                Vendor
              </p>
            </div>
          </div>
        </div>

      </div>
    </header>
  );
}