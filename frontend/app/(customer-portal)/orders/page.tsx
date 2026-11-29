'use client';

import Link from 'next/link';

import {
  ArrowRight,
  Package,
  PackageSearch,
  ShoppingBag,
} from 'lucide-react';

export default function OrdersPage() {
  return (
    <div>

      {/* HEADER */}
      <div className="mb-8">

        <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-400">
          Customer Portal / My Orders
        </p>

        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          My Orders
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Manage your regular marketplace purchases and Special Orders from one place.
        </p>

      </div>

      {/* ORDER TYPES */}
      <div className="grid gap-6 md:grid-cols-2">

        {/* REGULAR ORDERS */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50">
            <ShoppingBag className="h-6 w-6 text-blue-600" />
          </div>

          <h2 className="mt-5 text-lg font-extrabold text-slate-900">
            Regular Orders
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Orders placed for parts available from vendors in the MotoPartNG marketplace.
          </p>

          <div className="mt-6 flex items-center justify-between">

            <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
              Coming Soon
            </span>

            <Link
              href="/orders/regular"
              className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#4c2882] hover:underline"
            >
              View
              <ArrowRight className="h-4 w-4" />
            </Link>

          </div>

        </div>

        {/* SPECIAL ORDERS */}
        <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50">
            <PackageSearch className="h-6 w-6 text-[#4c2882]" />
          </div>

          <h2 className="mt-5 text-lg font-extrabold text-slate-900">
            Special Orders
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Request parts that are not currently available in the marketplace.
          </p>

          <div className="mt-6 flex items-center justify-between">

            <span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
              Available
            </span>

            <Link
              href="/orders/special"
              className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#4c2882] hover:underline"
            >
              View
              <ArrowRight className="h-4 w-4" />
            </Link>

          </div>

        </div>

      </div>

      {/* INFORMATION PANEL */}
      <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-6">

        <div className="flex gap-4">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
            <Package className="h-5 w-5 text-slate-500" />
          </div>

          <div>
            <h3 className="text-sm font-extrabold text-slate-800">
              One place for your purchasing activity
            </h3>

            <p className="mt-1 text-sm leading-6 text-slate-500">
              Regular marketplace orders and Special Orders are being developed as
              separate workflows so each can provide the appropriate tracking,
              payment, delivery, and communication experience.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}