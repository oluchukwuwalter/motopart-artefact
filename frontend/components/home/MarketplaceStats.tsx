import { Building2, ShieldCheck, Users, Package } from 'lucide-react'

const stats = [
  { value: '10', label: 'Nigerian Markets', icon: Building2, tone: 'green' },
  { value: '40', label: 'Verified Vendors', icon: ShieldCheck, tone: 'orange' },
  { value: '500', label: 'Active Users', icon: Users, tone: 'green' },
  { value: '10,000+', label: 'Auto Parts Products', icon: Package, tone: 'orange' },
]

export default function MarketplaceStats() {
  return (
    <section className="bg-white border-y border-slate-100">
      <div className="mx-auto grid max-w-7xl grid-cols-2 md:grid-cols-4 divide-x divide-slate-200 px-4 py-5 sm:px-6 lg:px-8">
        {stats.map(({ value, label, icon: Icon, tone }) => (
          <div key={label} className="flex items-center justify-center gap-3 px-3 py-3 sm:gap-4">
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${tone === 'green' ? 'bg-emerald-50 text-emerald-700' : 'bg-orange-50 text-orange-600'}`}>
              <Icon className="h-6 w-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold tracking-tight text-slate-900">{value}</div>
              <div className="text-xs font-semibold text-slate-500 sm:text-sm">{label}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
