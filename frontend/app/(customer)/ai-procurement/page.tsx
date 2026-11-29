'use client'

import Link from 'next/link'
import { FormEvent, useState } from 'react'
import { ArrowRight, Bot, CarFront, CheckCircle2, MapPin, Search, ShieldCheck, Store, Wrench } from 'lucide-react'

export default function AIProcurementPage() {
  const [vehicle, setVehicle] = useState('')
  const [request, setRequest] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!vehicle.trim() || !request.trim()) return
    setSubmitted(true)
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="bg-gradient-to-br from-motor-green-dark via-motor-green to-emerald-600 px-4 py-14 text-white md:py-20">
        <div className="motor-section">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-extrabold tracking-wide">
              <Bot className="h-4 w-4 text-orange-300" /> MOTORPART AI PROCUREMENT
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight md:text-5xl">
              Find the Right Part. With Intelligent Assistance.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/80 md:text-lg">
              Describe your vehicle and what you need. Motorpart AI is designed to help identify the right part, discover suitable vendors and markets, compare options and support your procurement journey.
            </p>
          </div>
        </div>
      </section>

      <section className="motor-section -mt-8 pb-14">
        <div className="grid gap-6 lg:grid-cols-[1.35fr_.65fr]">
          <div className="motor-card p-6 md:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-motor-green-soft text-motor-green">
                <Wrench className="h-6 w-6" />
              </span>
              <div>
                <h2 className="text-xl font-extrabold text-motor-navy">Tell Motorpart AI What You Need</h2>
                <p className="text-sm text-slate-500">The procurement assistant interface is ready for the AI engine.</p>
              </div>
            </div>

            <form onSubmit={submit} className="mt-7 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-bold text-motor-navy">Vehicle</label>
                <div className="relative">
                  <CarFront className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input
                    value={vehicle}
                    onChange={(e) => setVehicle(e.target.value)}
                    placeholder="e.g. Toyota Camry 2018, 2.5L"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm outline-none focus:border-motor-green"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-motor-navy">What part do you need?</label>
                <textarea
                  value={request}
                  onChange={(e) => setRequest(e.target.value)}
                  rows={6}
                  placeholder="Describe the part or problem. For example: I need front brake pads for my Toyota Camry. The brakes are making a grinding noise."
                  className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm leading-relaxed outline-none focus:border-motor-green"
                />
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-motor-orange px-6 py-3.5 font-bold text-white hover:bg-orange-600"
              >
                <Search className="h-5 w-5" /> Start AI Procurement <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {submitted && (
              <div className="mt-5 rounded-xl border border-motor-green/20 bg-motor-green-soft p-4 text-sm text-motor-green">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                  <div>
                    <strong>Request captured.</strong>
                    <p className="mt-1 text-motor-green/80">The AI procurement engine will use these vehicle and part requirements to search Motorpart&apos;s catalogue, markets, vendors and inventory.</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <aside className="motor-card h-fit p-6">
            <h2 className="text-lg font-extrabold text-motor-navy">What Motorpart AI Will Help With</h2>
            <div className="mt-5 space-y-4">
              {[
                [CarFront, 'Vehicle-aware search', 'Use make, model, year and engine details.'],
                [Search, 'Part identification', 'Interpret the customer description and identify likely parts.'],
                [Store, 'Vendor discovery', 'Find vendors carrying suitable inventory.'],
                [MapPin, 'Market discovery', 'Locate relevant Nigerian markets and lanes.'],
                [ShieldCheck, 'Procurement guidance', 'Support comparison and safer purchasing decisions.'],
              ].map(([Icon, title, text]) => {
                const I = Icon as typeof Search
                return (
                  <div key={String(title)} className="flex gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-motor-green"><I className="h-5 w-5" /></span>
                    <div><h3 className="text-sm font-bold text-motor-navy">{title}</h3><p className="mt-1 text-xs leading-relaxed text-slate-500">{text}</p></div>
                  </div>
                )
              })}
            </div>
          </aside>
        </div>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
          <strong className="text-motor-navy">Coming next:</strong> connect this interface to the Motorpart AI procurement engine so requests can be matched against Global Items, Vendor Inventory, Vendors, Markets and product availability.
        </div>

        <div className="mt-6">
          <Link href="/products/all" className="inline-flex items-center gap-2 text-sm font-bold text-motor-green hover:text-motor-green-dark">
            Browse Parts Manually <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  )
}
