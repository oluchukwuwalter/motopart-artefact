import { Search, Scale, ShoppingCart, PackageCheck, UserPlus, LogIn } from 'lucide-react'
import Link from 'next/link'

const steps = [
  ['1. Search', 'Find the part you need from verified vendors.', Search],
  ['2. Compare', 'Compare prices, specifications and sellers.', Scale],
  ['3. Order', 'Place your order with secure payment options.', ShoppingCart],
  ['4. Receive', 'Get your order delivered to your preferred location.', PackageCheck],
]

export default function HowItWorks() {
  return (
    <section className="bg-slate-50 py-16">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-5 lg:px-8">
        <div className="lg:col-span-3 rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
          <p className="mb-2 text-sm font-bold uppercase tracking-wider text-orange-600">Simple marketplace experience</p>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">How Motorpart Works</h2>
          <p className="mt-2 text-slate-600">From market search to your doorstep — four simple steps.</p>
          <div className="mt-9 grid gap-7 sm:grid-cols-4">
            {steps.map(([title, text, Icon]: any) => (
              <div key={title} className="text-center sm:text-left">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 sm:mx-0"><Icon className="h-7 w-7" /></div>
                <h3 className="mt-4 font-extrabold text-slate-900">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="relative overflow-hidden rounded-3xl bg-emerald-900 p-8 text-white shadow-sm lg:col-span-2">
          <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-orange-500/20" />
          <p className="relative text-sm font-bold uppercase tracking-wider text-orange-300">Join the marketplace</p>
          <h2 className="relative mt-2 text-3xl font-extrabold">Join Motorpart Today</h2>
          <p className="relative mt-3 leading-7 text-emerald-50/90">Access auto parts from verified vendors across Nigeria, or create a vendor account and start reaching buyers.</p>
          <div className="relative mt-7 grid gap-3 sm:grid-cols-2">
            <Link href="/signup" className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 font-bold hover:bg-orange-600"><UserPlus className="h-5 w-5" /> Sign Up</Link>
            <Link href="/login" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/40 bg-white/10 px-5 py-3 font-bold hover:bg-white hover:text-emerald-900"><LogIn className="h-5 w-5" /> Login</Link>
          </div>
          <ul className="relative mt-6 space-y-2 text-sm text-emerald-50">
            <li>✓ Buy with confidence</li><li>✓ Verified vendor discovery</li><li>✓ Buyer protection</li><li>✓ Nationwide delivery</li>
          </ul>
        </div>
      </div>
    </section>
  )
}
