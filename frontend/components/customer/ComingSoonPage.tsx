'use client';

import Link from 'next/link';

import {
  ArrowLeft,
  Bell,
  CreditCard,
  MessageSquare,
  Package,
  Settings,
  UserRound,
  Wrench,
} from 'lucide-react';

interface ComingSoonPageProps {
  title: string;
  description: string;
  icon?: 'profile' | 'orders' | 'messages' | 'notifications' | 'payments' | 'settings';
}

const icons = {
  profile: UserRound,
  orders: Package,
  messages: MessageSquare,
  notifications: Bell,
  payments: CreditCard,
  settings: Settings,
};

export default function ComingSoonPage({
  title,
  description,
  icon = 'settings',
}: ComingSoonPageProps) {
  const Icon = icons[icon];

  return (
    <div className="min-h-[calc(100vh-140px)]">

      {/* PAGE HEADER */}
      <div className="mb-8">

        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-slate-400">
          <span>Customer Portal</span>
          <span>/</span>
          <span className="text-slate-600">{title}</span>
        </div>

        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          {title}
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          {description}
        </p>

      </div>

      {/* COMING SOON CARD */}
      <div className="flex min-h-[460px] items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

        <div className="mx-auto max-w-md text-center">

          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-purple-50 ring-1 ring-purple-100">
            <Icon className="h-9 w-9 text-[#4c2882]" />
          </div>

          <div className="mt-7">

            <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#c56f36]">
              <Wrench className="h-3.5 w-3.5" />
              Coming Soon
            </div>

            <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-slate-900">
              {title}
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              {description}
            </p>

            <p className="mt-4 text-xs leading-5 text-slate-400">
              This section is currently being developed and will become
              available in a future release of the MotoPartNG customer portal.
            </p>

          </div>

          <div className="mt-8">

            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-[#172033] px-5 py-3 text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-sm transition hover:bg-slate-800"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>

          </div>

        </div>

      </div>

    </div>
  );
}