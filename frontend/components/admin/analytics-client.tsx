"use client";
import { Store, CheckCircle, MapPin, Users } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { useAdminAnalytics } from '@/hooks/fetch/use-admin-analytics';

export default function AnalyticsClient() {
  const { data: metrics, isLoading } = useAdminAnalytics(undefined);

  const safeMetrics = metrics ?? { total: 0, verified: 0, states: 0, userRoles: {} };

  return (
    <div className="space-y-8 mt-12">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-32 bg-slate-200 animate-pulse rounded-xl" />
          ))
        ) : (
          <>
            <MetricCard title="Registered Shops" value={safeMetrics.total} icon={Store} color="text-blue-600" bgColor="bg-blue-50" />
            <MetricCard title="Verified Shops" value={safeMetrics.verified} icon={CheckCircle} color="text-[#1D9E75]" bgColor="bg-emerald-50" />
            <MetricCard title="States Served" value={safeMetrics.states} icon={MapPin} color="text-amber-600" bgColor="bg-amber-50" />
          </>
        )}
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
          <Users className="w-5 h-5 text-slate-500" />
          User Distribution
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-24 bg-slate-200 animate-pulse rounded-xl" />
            ))
          ) : (
            Object.entries(safeMetrics.userRoles as Record<string, number>).map(([role, count]) => (
              <div key={role} className="p-6 bg-white border border-slate-200 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{role}S</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{count}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon: Icon, color, bgColor }: any) {
  return (
    <Card className="p-6 bg-white border-slate-200 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{title}</p>
          <p className="text-3xl font-bold text-slate-900">{value}</p>
        </div>
        <div className={`p-3 rounded-xl ${bgColor} ${color}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </Card>
  );
}