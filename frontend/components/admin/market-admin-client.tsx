"use client";

import { Store, ShieldCheck, KeyRound, Building2 } from 'lucide-react';
import { Card } from '@/components/ui/card';

export default function MarketAdminClient() {
  return (
    <div className="max-w-5xl mx-auto mt-8 space-y-10">
      <div className="relative overflow-hidden bg-slate-900 rounded-3xl p-8 md:p-12 shadow-xl border border-slate-800">
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-emerald-500/20 rounded-full blur-3xl"></div>

        <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
          <div className="flex-1 space-y-5 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full text-xs font-bold tracking-widest text-emerald-400 uppercase border border-white/10">
              <ShieldCheck className="w-4 h-4" />
              Market Admin Verified
            </div>
            
            <h1 className="text-3xl md:text-5xl font-bold text-white tracking-tight">
              Welcome to Your Market Space
            </h1>
            
            <p className="text-slate-300 text-sm md:text-base max-w-xl leading-relaxed mx-auto md:mx-0">
              Your digital hub is ready. As a Market Administrator, your primary responsibility is to oversee the successful operation and security of your designated market area.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Your Responsibilities</h2>
          <p className="text-sm text-slate-500 mt-1">An overview of your administrative duties.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Role 1: Creating Market */}
          <Card className="p-6 border-slate-200 bg-white flex flex-col h-full shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-5">
              <Building2 className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-slate-900 mb-2">Market Creation</h3>
            <p className="text-sm text-slate-500 grow">
              Assist in setting up the digital infrastructure for physical auto parts markets, including establishing base details and operational frameworks.
            </p>
          </Card>

          {/* Role 2: Managing Market */}
          <Card className="p-6 border-slate-200 bg-white flex flex-col h-full shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center mb-5">
              <Store className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-slate-900 mb-2">Market Management</h3>
            <p className="text-sm text-slate-500 grow">
              Oversee day-to-day vendor operations, manage active inventory listings, and ensure the market runs smoothly and efficiently.
            </p>
          </Card>

          <Card className="p-6 border-slate-200 bg-white flex flex-col h-full shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center mb-5">
              <KeyRound className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-slate-900 mb-2">Account Security</h3>
            <p className="text-sm text-slate-500 grow">
              Maintain the security of your administrative access. You have full control to update and manage your account passwords as needed.
            </p>
          </Card>

        </div>
      </div>

    </div>
  );
}