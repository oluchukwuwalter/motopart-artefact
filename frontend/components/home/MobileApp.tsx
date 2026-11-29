import { Download, ShieldCheck, ShoppingCart, Truck } from 'lucide-react'

export default function MobileApp() {
  return (
    <section className="bg-emerald-900 py-14 text-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-10 px-6 lg:flex-row lg:justify-between lg:px-8">
        <div className="max-w-2xl">
          <p className="mb-2 text-sm font-bold uppercase tracking-[0.18em] text-orange-300">Motorpart Mobile</p>
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Shop, compare and order on the go.</h2>
          <p className="mt-4 max-w-xl text-emerald-50/90">Find parts, track orders, connect with verified vendors and manage your marketplace activity from your phone.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-bold text-emerald-900 shadow-sm"><Download className="h-5 w-5" /> Google Play</button>
            <button className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 font-bold text-white"><Download className="h-5 w-5" /> App Store</button>
          </div>
        </div>
        <div className="grid w-full max-w-xl grid-cols-3 gap-3">
          {[
            ['Shop Anywhere', ShoppingCart],
            ['Track Orders', Truck],
            ['Secure Shopping', ShieldCheck],
          ].map(([label, Icon]: any) => (
            <div key={label} className="rounded-2xl border border-white/15 bg-white/10 p-5 text-center backdrop-blur-sm">
              <Icon className="mx-auto mb-3 h-7 w-7 text-orange-300" />
              <span className="text-sm font-semibold">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
