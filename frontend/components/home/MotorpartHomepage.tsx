'use client'

import Image from 'next/image'
import Link from 'next/link'
import { FormEvent, useEffect, useState } from 'react'
import {
  ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, CircleDollarSign,
  Download, LockKeyhole, MapPin, Package, Search, Send,
  ShieldCheck, ShoppingCart, Smartphone, Star, Store, Truck, UserPlus,
  Users, Wrench, Zap,
} from 'lucide-react'
import { toast } from 'sonner'
import {
  usePublicFeaturedVendors,
  usePublicTestimonials,
  useSubmitFeedback,
  usePublicSubCategoryProducts,
} from '@/hooks/fetch/use-public'

const heroSlides = [
  {
    image: '/sliders/nation-wide-delivery.png',
    eyebrow: 'TRUSTED • VERIFIED • NATIONWIDE',
    title: <>Nigeria's Trusted Marketplace<br />for <span className="motor-accent">Auto Spare Parts</span></>,
    text: 'Buy genuine and quality auto spare parts from verified vendors across Nigeria. Compare prices, enjoy buyer protection and get your parts delivered to your preferred location.',
  },
  {
    image: '/sliders/happy-vendor.png',
    eyebrow: 'JOIN MOTORPART • GROW YOUR BUSINESS',
    title: <>Become a <span className="motor-accent">Verified Vendor</span><br />on Motorpart</>,
    text: 'Create your vendor profile, showcase your inventory and reach buyers looking for the right parts.',
  },
  {
    image: '/sliders/customer-using-app.png',
    eyebrow: 'FAST • EASY • RELIABLE',
    title: <>Find the Right Part<br />at the <span className="motor-accent">Right Place</span></>,
    text: 'Search trusted vendors, compare products and order the right auto spare parts quickly and securely.',
  },
]

const categoryCards = [
  ['/engine.png', 'Engine Parts'],
  ['/brakes.jpg', 'Brake System'],
  ['/suspension.jpg', 'Suspension & Steering'],
  ['/electrical.jpg', 'Electrical & Electronics'],
  ['/fuel.jpeg', 'Filters'],
  ['/lighting.png', 'Body Parts'],
  ['/cooling.jpeg', 'Lubricants & Fluids'],
  ['/Transmission.jpg', 'Accessories'],
]

export function MotorpartHomepage() {
  const [slide, setSlide] = useState(0)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')

  const { data: vendors = [] } = usePublicFeaturedVendors()
  const { data: testimonials = [] } = usePublicTestimonials()
  const submitFeedback = useSubmitFeedback()

  const {
    data: popularProductsData,
    isLoading: popularProductsLoading,
    isError: popularProductsError,
  } = usePublicSubCategoryProducts('all')

  useEffect(() => {
    const timer = setInterval(
      () => setSlide((s) => (s + 1) % heroSlides.length),
      7000
    )

    return () => clearInterval(timer)
  }, [])

  const submit = (e: FormEvent) => {
    e.preventDefault()

    if (!name || !email || !message) {
      toast.error('Please complete all feedback fields.')
      return
    }

    submitFeedback.mutate(
      { name, email, message },
      {
        onSuccess: () => {
          toast.success('Thank you! Your feedback has been sent.')
          setName('')
          setEmail('')
          setMessage('')
        },
        onError: () =>
          toast.error('Unable to send feedback. Please try again.'),
      }
    )
  }

  const products = (popularProductsData?.inventory || []).slice(0, 6)

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#edf9f5] via-[#e4f5ee] to-[#f8fcfa]">
        {/* Decorative background shapes keep the hero visually distinct from the rest of the page. */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-24 top-16 h-72 w-72 rounded-full bg-motor-green/10 blur-3xl" />
          <div className="absolute right-[-8rem] top-[-5rem] h-96 w-96 rounded-full bg-motor-orange/10 blur-3xl" />
          <div className="absolute bottom-[-8rem] left-1/3 h-80 w-80 rounded-full bg-emerald-200/30 blur-3xl" />
          <div className="absolute left-0 top-0 h-full w-full opacity-30 [background-image:radial-gradient(#087f5b_1px,transparent_1px)] [background-size:24px_24px]" />
        </div>

        <div className="relative z-10 px-3 py-5 sm:px-5 lg:px-6 lg:py-7">
          {/* Centralized slider card sitting on top of the themed hero background. */}
          <div className="mx-auto max-w-[1320px] overflow-hidden rounded-[28px] border border-white/70 bg-white/35 shadow-[0_24px_70px_rgba(7,26,58,.12)] backdrop-blur-[2px]">
            <div className="relative min-h-[520px] lg:min-h-[540px]">
              {heroSlides.map((item, i) => (
                <div
                  key={item.image}
                  className={`absolute inset-0 transition-opacity duration-700 ${
                    i === slide
                      ? 'opacity-100'
                      : 'opacity-0 pointer-events-none'
                  }`}
                >
                  <Image
                    src={item.image}
                    alt="Motorpart auto parts marketplace"
                    fill
                    priority={i === 0}
                    className="object-cover object-center"
                  />

                  {/* Soft left-side overlay preserves readability without hiding the photography. */}
                  <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/72 via-[52%] to-transparent" />
                  <div className="absolute inset-y-0 left-0 w-[52%] bg-white/10" />
                </div>
              ))}

              <div className="motor-section relative z-10 min-h-[520px] lg:min-h-[540px] flex items-center py-12 lg:py-14">
                <div className="max-w-[590px]">
                  <span className="inline-flex rounded-full bg-motor-green-soft/95 px-4 py-2 text-xs font-extrabold tracking-wider text-motor-green shadow-sm">
                    {heroSlides[slide].eyebrow}
                  </span>

                  <h1 className="mt-5 text-4xl md:text-5xl lg:text-[56px] leading-[1.04] motor-heading">
                    {heroSlides[slide].title}
                  </h1>

                  <p className="mt-5 max-w-xl text-base md:text-lg leading-relaxed text-slate-600">
                    {heroSlides[slide].text}
                  </p>

                  <div className="mt-7 flex flex-wrap gap-3">
                    <Link
                      href="/products/all"
                      className="inline-flex items-center gap-2 rounded-xl bg-motor-orange px-6 py-3.5 font-bold text-white shadow-lg shadow-orange-200 hover:bg-orange-600"
                    >
                      <ShoppingCart className="h-5 w-5" />
                      Shop Now
                      <ArrowRight className="h-4 w-4" />
                    </Link>

                    <Link
                      href="/signup"
                      className="inline-flex items-center gap-2 rounded-xl border-2 border-motor-green bg-white/95 px-6 py-3.5 font-bold text-motor-green shadow-sm hover:bg-motor-green-soft"
                    >
                      <Store className="h-5 w-5" />
                      Become a Vendor
                    </Link>
                  </div>

                  <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {[
                      [ShieldCheck, 'Verified', 'Vendors'],
                      [CircleDollarSign, 'Money Back', 'Protection'],
                      [LockKeyhole, 'Secure', 'Payments'],
                      [Truck, 'Nationwide', 'Delivery'],
                    ].map(([Icon, a, b]) => {
                      const I = Icon as typeof ShieldCheck

                      return (
                        <div
                          key={String(a)}
                          className="flex items-center gap-2 text-xs font-semibold text-slate-700"
                        >
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-motor-green shadow-sm">
                            <I className="h-5 w-5" />
                          </span>

                          <span>
                            {a}
                            <br />
                            {b}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>

              <button
                onClick={() =>
                  setSlide(
                    (slide - 1 + heroSlides.length) % heroSlides.length
                  )
                }
                aria-label="Previous hero slide"
                className="absolute left-4 top-1/2 z-20 -translate-y-1/2 rounded-full bg-motor-green/95 p-2.5 text-white shadow-lg transition hover:bg-motor-green-dark"
              >
                <ChevronLeft />
              </button>

              <button
                onClick={() =>
                  setSlide((slide + 1) % heroSlides.length)
                }
                aria-label="Next hero slide"
                className="absolute right-4 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/95 p-2.5 text-motor-green shadow-lg transition hover:bg-white"
              >
                <ChevronRight />
              </button>

              <div className="absolute bottom-5 left-0 right-0 z-20 flex justify-center gap-2">
                {heroSlides.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setSlide(i)}
                    aria-label={`Go to hero slide ${i + 1}`}
                    className={`h-2 rounded-full transition-all ${
                      i === slide
                        ? 'w-8 bg-motor-green'
                        : 'w-2 bg-slate-300'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AI PROCUREMENT */}
      <section className="motor-section py-10 md:py-12">
        <div className="relative overflow-hidden rounded-3xl border border-motor-green/15 bg-gradient-to-br from-motor-green-dark via-motor-green to-emerald-700 p-6 text-white shadow-[0_20px_50px_rgba(7,26,58,.12)] md:p-8 lg:p-10">

          {/* Decorative background */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
            <div className="absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-emerald-300/10 blur-3xl" />
          </div>

          <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[1.15fr_.85fr]">

            {/* CONTENT */}
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-orange-200">
                <Wrench className="h-3.5 w-3.5" />
                Motorpart AI Procurement
              </span>

              <h2 className="mt-4 max-w-2xl text-3xl font-extrabold leading-tight md:text-4xl lg:text-[42px]">
                Need Help Finding the{' '}
                <span className="text-orange-400">Right Part?</span>
              </h2>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/85 md:text-base">
                Let Motorpart AI Assist You. Tell us your vehicle details and
                describe the part you need. Our AI Procurement Assistant will
                help you identify suitable parts, find vendors and markets,
                compare available options and guide you through the purchase.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/ai-procurement"
                  className="inline-flex items-center gap-2 rounded-xl bg-motor-orange px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-orange-900/20 transition hover:bg-orange-600"
                >
                  <Zap className="h-5 w-5" />
                  Ask Motorpart AI
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  href="/products/all"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-white/15"
                >
                  Browse Parts
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-white/75">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-orange-400" />
                  Vehicle-aware search
                </span>

                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-orange-400" />
                  Vendor discovery
                </span>

                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-orange-400" />
                  Market discovery
                </span>

                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-orange-400" />
                  Price comparison
                </span>
              </div>
            </div>

            {/* AI PROCUREMENT PREVIEW */}
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 shadow-xl backdrop-blur-sm md:p-5">
              <div className="rounded-xl bg-white p-4 text-slate-700 shadow-lg">

                <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-motor-green-soft text-motor-green">
                    <Wrench className="h-5 w-5" />
                  </div>

                  <div>
                    <p className="text-xs font-extrabold text-motor-navy">
                      Motorpart AI Procurement
                    </p>

                    <p className="text-[10px] text-slate-500">
                      Find the right part faster
                    </p>
                  </div>

                  <span className="ml-auto flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[9px] font-bold text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    AI Ready
                  </span>
                </div>

                <div className="mt-4 space-y-3">

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <p className="text-[9px] font-extrabold uppercase tracking-wide text-slate-400">
                      Vehicle
                    </p>

                    <p className="mt-1 text-xs font-bold text-motor-navy">
                      Toyota Camry 2018 • 2.5L
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <p className="text-[9px] font-extrabold uppercase tracking-wide text-slate-400">
                      What do you need?
                    </p>

                    <p className="mt-1 text-xs text-slate-600">
                      Front brake pads. I need something reliable and
                      affordable.
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-lg bg-motor-green-soft p-2 text-center">
                      <Store className="mx-auto h-4 w-4 text-motor-green" />

                      <p className="mt-1 text-[9px] font-bold text-motor-green">
                        Vendors
                      </p>
                    </div>

                    <div className="rounded-lg bg-orange-50 p-2 text-center">
                      <MapPin className="mx-auto h-4 w-4 text-motor-orange" />

                      <p className="mt-1 text-[9px] font-bold text-motor-orange">
                        Markets
                      </p>
                    </div>

                    <div className="rounded-lg bg-slate-100 p-2 text-center">
                      <CircleDollarSign className="mx-auto h-4 w-4 text-slate-600" />

                      <p className="mt-1 text-[9px] font-bold text-slate-600">
                        Compare
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-motor-green-soft px-3 py-2.5">
                    <div>
                      <p className="text-[9px] font-bold uppercase text-motor-green">
                        Procurement Assistant
                      </p>

                      <p className="text-[10px] text-slate-600">
                        Search catalogue and vendors
                      </p>
                    </div>

                    <ArrowRight className="h-4 w-4 text-motor-green" />
                  </div>

                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="motor-section -mt-2 relative z-20 rounded-2xl bg-white shadow-[0_10px_35px_rgba(7,26,58,.08)] border border-slate-100">
        <div className="grid grid-cols-2 divide-x divide-slate-200 md:grid-cols-4">
          {[
            [Store, '10', 'Nigerian Markets', 'green'],
            [Users, '40', 'Verified Vendors', 'orange'],
            [Users, '500', 'Active Users', 'green'],
            [Package, '10,000+', 'Auto Parts Products', 'green'],
          ].map(([Icon, value, label, tone]) => {
            const I = Icon as typeof Store

            return (
              <div
                key={String(label)}
                className="flex items-center gap-3 px-5 py-5 md:px-8"
              >
                <span
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                    tone === 'orange'
                      ? 'bg-orange-50 text-motor-orange'
                      : 'bg-motor-green-soft text-motor-green'
                  }`}
                >
                  <I />
                </span>

                <div>
                  <strong className="block text-2xl font-extrabold text-motor-navy">
                    {value}
                  </strong>

                  <span className="text-xs font-semibold text-slate-500">
                    {label}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* HOW IT WORKS + JOIN */}
      <section className="motor-section py-14">
        <div className="grid gap-5 lg:grid-cols-[1.25fr_.9fr]">

          <div className="motor-card p-6 md:p-7">
            <div className="mb-7 border-l-4 border-motor-orange pl-3">
              <h2 className="text-2xl md:text-3xl motor-heading">
                How <span className="motor-accent">Motorpart</span> Works
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                From market search to your doorstep — four simple steps.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
              {[
                [Search, '1. Search', 'Find the parts you need from verified vendors.'],
                [CircleDollarSign, '2. Compare', 'Compare prices, specifications and sellers.'],
                [ShoppingCart, '3. Order', 'Place your order with secure payment.'],
                [Package, '4. Receive', 'Get it delivered to your preferred location.'],
              ].map(([Icon, title, text], i) => {
                const I = Icon as typeof Search

                return (
                  <div key={String(title)} className="text-center">
                    <span
                      className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${
                        i % 2
                          ? 'bg-orange-50 text-motor-orange'
                          : 'bg-motor-green-soft text-motor-green'
                      }`}
                    >
                      <I className="h-7 w-7" />
                    </span>

                    <h3 className="mt-3 text-sm font-extrabold text-motor-navy">
                      {title}
                    </h3>

                    <p className="mt-2 text-xs leading-relaxed text-slate-500">
                      {text}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-motor-green-dark to-motor-green p-7 text-white shadow-lg">
            <div className="flex h-full flex-col justify-center">
              <h2 className="text-3xl font-extrabold">
                Join <span className="text-orange-400">Motorpart</span> Today
              </h2>

              <p className="mt-3 max-w-md text-sm text-white/80">
                Access auto parts from verified vendors across Nigeria.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/signup"
                  className="rounded-xl bg-motor-orange px-5 py-3 text-sm font-bold"
                >
                  Create Free Account
                </Link>

                <Link
                  href="/signin"
                  className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-motor-green"
                >
                  Login
                </Link>
              </div>

              <ul className="mt-6 space-y-2 text-sm text-white/90">
                {[
                  'Buy with confidence',
                  'Enjoy buyer protection',
                  'Fast and reliable delivery',
                  'Access multiple vendors',
                ].map((x) => (
                  <li key={x} className="flex gap-2">
                    <CheckCircle2 className="h-4 w-4 text-orange-400" />
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          </div>

        </div>
      </section>

      {/* PRODUCTS + VENDORS */}
      <section className="motor-section pb-14">
        <div className="grid gap-8 lg:grid-cols-[1.9fr_1fr]">

          <div>
            <SectionHeading
              title="Popular Products"
              subtitle="Quality auto parts from trusted vendors with applicable money-back protection."
              href="/products/all"
            />

            {popularProductsLoading ? (
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="motor-card overflow-hidden p-3"
                  >
                    <div className="aspect-square animate-pulse rounded-xl bg-slate-200" />

                    <div className="mt-3 h-4 animate-pulse rounded bg-slate-200" />

                    <div className="mt-2 h-3 w-2/3 animate-pulse rounded bg-slate-200" />

                    <div className="mt-3 h-4 w-1/2 animate-pulse rounded bg-slate-200" />
                  </div>
                ))}
              </div>
            ) : popularProductsError ? (
              <div className="motor-card p-8 text-center text-sm text-slate-500">
                Unable to load products at the moment.
              </div>
            ) : products.length === 0 ? (
              <div className="motor-card p-8 text-center text-sm text-slate-500">
                No products are currently available.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                {products.map((p: any) => {
                  const productName =
                   p.globalItem?.name || "Quality Auto Part";

                   const isOutOfStock = Number(p.qtyAvailable ?? 0) <= 0;

                  return (
                    <Link
                      key={p.id}
                      href={`/products/all/${p.id}`}
                      className="motor-card group overflow-hidden p-3 transition hover:-translate-y-1 hover:shadow-lg"
                    >
                      {/* IMAGE */}
                      <div className="relative aspect-square overflow-hidden rounded-xl bg-slate-50">
                        <img
                          src={
                            p.image ||
                            p.globalItem?.image ||
                            '/placeholder-product.jpg'
                          }
                          alt={productName}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />

                        {p.vehicleMake && (
                          <span className="absolute left-2 top-2 rounded-md bg-white px-2 py-1 text-[10px] font-extrabold uppercase text-motor-navy shadow">
                            {p.vehicleMake}
                          </span>
                        )}

                        <span className={`absolute right-2 top-2 rounded-md px-2 py-1 text-[10px] font-bold shadow-sm
                         ${isOutOfStock? "bg-red-50 text-red-700": "bg-emerald-50 text-emerald-700" }`}>
                               {isOutOfStock ? "OUT OF STOCK" : "AVAILABLE"}
                       </span>
                      </div>

                      {/* DETAILS */}
                      <h3 className="mt-3 line-clamp-2 text-sm font-extrabold text-motor-navy">
                        {productName}
                      </h3>

                      {p.vehicleModel && (
                        <p className="mt-1 line-clamp-1 text-[11px] text-slate-500">
                          {p.vehicleModel}
                        </p>
                      )}

                      {p.partNumber && (
                        <p className="mt-1 line-clamp-1 text-[10px] text-slate-400">
                          Part No: {p.partNumber}
                        </p>
                      )}

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <strong className="text-sm text-motor-orange">
                          {new Intl.NumberFormat('en-NG', {
                            style: 'currency',
                            currency: 'NGN',
                            maximumFractionDigits: 0,
                          }).format(Number(p.price || 0))}
                        </strong>

                        <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-motor-green opacity-0 transition-all duration-300 group-hover:opacity-100">
                          View Details
                          <ArrowRight className="h-3 w-3" />
                        </span>
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </div>

          <div>
            <SectionHeading
              title="Featured Vendors"
              subtitle="Trusted and verified vendors from major markets."
              href="/vendors"
            />

            <div className="space-y-3">
              {(vendors.length ? vendors.slice(0, 3) : []).map(
                (profile: any) => {
                  const shop = profile.user?.shop

                  if (!shop) return null

                  return (
                    <div
                      key={profile.id}
                      className="motor-card flex items-center gap-3 p-3"
                    >
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full bg-slate-100">
                        <img
                          src={
                            profile.profileImage ||
                            '/placeholder-user.jpg'
                          }
                          alt={shop.businessName}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-extrabold text-motor-navy">
                          {shop.businessName}
                        </h3>

                        <p className="flex items-center gap-1 text-[11px] text-slate-500">
                          <MapPin className="h-3 w-3" />
                          {shop.market?.name || 'Nigeria'}
                        </p>

                        <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-motor-green">
                          <ShieldCheck className="h-3 w-3" />
                          Verified
                        </span>
                      </div>

                      <Link
                        href={`/shop/${shop.id}`}
                        className="rounded-lg border border-motor-green px-3 py-2 text-[11px] font-bold text-motor-green"
                      >
                        Visit Store
                      </Link>
                    </div>
                  )
                }
              )}

              {!vendors.length && (
                <div className="motor-card p-6 text-center text-sm text-slate-500">
                  Verified vendors will appear here as they are featured.
                </div>
              )}
            </div>
          </div>

        </div>
      </section>

      {/* SPECIAL ORDER */}
      <section className="motor-section pb-14">
        <Link
          href="/special-order"
          className="group block overflow-hidden rounded-2xl border border-motor-green/15 bg-gradient-to-r from-motor-green-dark via-motor-green to-emerald-700 p-6 text-white shadow-lg transition hover:-translate-y-0.5 md:p-8"
        >
          <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
            <div>
              <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.15em] text-orange-200">
                Special Order Service
              </span>

              <h2 className="mt-2 text-2xl font-extrabold md:text-3xl">
                Can't Find What You Are Looking For?
              </h2>

              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-white/85 md:text-base">
                Place a special order now and let Motorpart help you source the right auto part
                and get it delivered to your preferred location.
              </p>
            </div>

            <span className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-motor-orange px-6 py-3.5 text-sm font-extrabold shadow-md transition group-hover:bg-orange-600">
              Place Special Order
              <ArrowRight className="h-4 w-4" />
            </span>
          </div>
        </Link>
      </section>

      {/* TESTIMONIALS */}
      <section className="bg-slate-50 py-14">
        <div className="motor-section">
          <SectionHeading
            title="What Our Customers Are Saying"
            subtitle="Real feedback from verified buyers."
            href="/reviews"
          />

          <div className="mt-6 overflow-hidden">
            <div className="flex gap-5 overflow-x-auto pb-3 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {(testimonials.length
                ? testimonials
                : [
                    {
                      name: 'Emeka Johnson',
                      role: 'Verified Buyer',
                      text: 'I found the exact part I needed at a great price. Delivery was fast and the vendor was very professional.',
                      rating: 5,
                    },
                    {
                      name: 'Grace Ada',
                      role: 'Fleet Manager',
                      text: 'The verification system gives me confidence when choosing a vendor, and ordering is straightforward.',
                      rating: 5,
                    },
                    {
                      name: 'Chinedu Okafor',
                      role: 'Mechanic',
                      text: 'It is much easier to compare parts and sellers without having to call several shops first.',
                      rating: 5,
                    },
                  ]
              )
                .slice(0, 8)
                .map((t: any, i: number) => (
                  <article
                    key={i}
                    className="motor-card min-w-[290px] snap-start p-6 md:min-w-[360px] lg:min-w-[390px]"
                  >
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`h-4 w-4 ${
                            n <= (t.rating || 5)
                              ? 'fill-orange-400 text-orange-400'
                              : 'text-slate-200'
                          }`}
                        />
                      ))}
                    </div>

                    <p className="mt-4 text-sm italic leading-relaxed text-slate-600">
                      “{t.text || t.message}”
                    </p>

                    <div className="mt-5 flex items-center gap-3">
                      <img
                        src={t.image || '/placeholder-user.jpg'}
                        alt=""
                        className="h-11 w-11 rounded-full object-cover"
                      />

                      <div>
                        <strong className="block text-sm text-motor-navy">
                          {t.name}
                        </strong>

                        <span className="text-[10px] font-bold uppercase text-motor-green">
                          {t.role || 'Verified Buyer'}
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
            </div>
          </div>
        </div>
      </section>

      {/* FEEDBACK + APP */}
  {/* FEEDBACK + APP */}
<section className="bg-white py-14">
  <div className="motor-section grid gap-6 lg:grid-cols-2">

    {/* FEEDBACK */}
    <div className="motor-card rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-7">

      <SectionHeading
        title="Give Us Your Feedback"
        subtitle="How can we make your experience better? Let us know below."
      />

      <form onSubmit={submit} className="mt-5 space-y-3">

        <div className="grid gap-3 sm:grid-cols-2">

          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your Name"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none transition focus:border-motor-green focus:ring-1 focus:ring-motor-green/20"
          />

          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            placeholder="you@email.com"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none transition focus:border-motor-green focus:ring-1 focus:ring-motor-green/20"
          />

        </div>

        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us what you think..."
          rows={5}
          className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none transition focus:border-motor-green focus:ring-1 focus:ring-motor-green/20"
        />

        <button
          type="submit"
          disabled={submitFeedback.isPending}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-motor-green px-4 py-3 font-bold text-white transition hover:bg-motor-green-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Send className="h-4 w-4" />

          {submitFeedback.isPending
            ? 'Sending...'
            : 'Send Feedback'}
        </button>

      </form>
    </div>

    {/* MOBILE APP */}
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

      {/* APP HEADER */}
      <div className="px-6 pt-6 text-center md:px-8 md:pt-7">

        <div className="inline-flex items-center gap-2 rounded-full bg-motor-green/10 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-motor-green">
          <Smartphone className="h-3.5 w-3.5" />
          Motorpart Mobile
        </div>

        <h2 className="mt-3 text-2xl font-black leading-tight text-motor-navy md:text-3xl">
          Download Our Mobile App
        </h2>

        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
          Shop, compare prices, connect with verified vendors and manage
          your orders wherever you are.
        </p>

      </div>

      {/* MOBILE APP IMAGE */}
      <div className="relative mt-6 h-[360px] w-full overflow-hidden bg-slate-50 md:h-[400px]">

        <img
          src="/mobile.png"
          alt="Motorpart mobile application"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        <div className="absolute right-4 top-4 rounded-full bg-white px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-wider text-motor-green shadow-md">
          Coming Soon
        </div>

      </div>

      {/* APP STORE LINKS */}
      <div className="flex flex-wrap justify-center gap-3 px-6 py-6 md:px-8">

        <div className="flex items-center gap-3 rounded-xl bg-black px-4 py-2.5 text-white shadow-sm">

          <span className="text-xl leading-none">
            ▶
          </span>

          <div className="text-left">
            <p className="text-[8px] font-medium uppercase tracking-wide text-white/60">
              Coming Soon
            </p>

            <p className="text-sm font-extrabold leading-tight">
              Google Play
            </p>
          </div>

        </div>

        <div className="flex items-center gap-3 rounded-xl bg-black px-4 py-2.5 text-white shadow-sm">

          <span className="text-xl leading-none">
            
          </span>

          <div className="text-left">
            <p className="text-[8px] font-medium uppercase tracking-wide text-white/60">
              Coming Soon
            </p>

            <p className="text-sm font-extrabold leading-tight">
              App Store
            </p>
          </div>

        </div>

      </div>

    </div>

  </div>
</section>

      {/* CATEGORIES */}
      <section className="motor-section py-14">
        <SectionHeading
          title="Other Products in Our Store"
          subtitle="Browse by category and find the right parts for your vehicle."
          href="/products/all"
        />

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
          {categoryCards.map(([img, label]) => (
            <Link
              href="/products/all"
              key={label}
              className="motor-card group p-3 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="relative aspect-square overflow-hidden rounded-xl bg-slate-50">
                <img
                  src={img}
                  alt={label}
                  className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              <span className="mt-3 block text-xs font-extrabold leading-tight text-motor-navy">
                {label}
              </span>

              <span className="mt-1 inline-flex items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-wide text-motor-green">
                Explore
                <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}

function SectionHeading({
  title,
  subtitle,
  href,
  light = false,
}: {
  title: string
  subtitle?: string
  href?: string
  light?: boolean
}) {
  return (
    <div className="mb-5 flex items-start justify-between gap-4">
      <div className="min-w-0 border-l-4 border-motor-orange pl-3">
        <h2
          className={`text-xl md:text-2xl font-extrabold leading-tight ${
            light ? 'text-white' : 'text-motor-navy'
          }`}
        >
          {title}
        </h2>

        {subtitle && (
          <p
            className={`mt-1 max-w-xl text-sm leading-relaxed font-semibold ${
              light ? 'text-white/80' : 'text-motor-green'
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>

      {href && (
        <Link
          href={href}
          className="hidden shrink-0 items-center gap-1 pt-1 text-xs font-bold text-motor-orange sm:flex"
        >
          View All
          <ArrowRight className="h-3 w-3" />
        </Link>
      )}
    </div>
  )
}