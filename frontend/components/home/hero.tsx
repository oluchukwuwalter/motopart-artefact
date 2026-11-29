'use client'

import { useCallback, useEffect, useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import {
  ChevronLeft,
  ChevronRight,
  LockKeyhole,
  ShieldCheck,
  Truck,
  Search,
  WalletCards,
} from 'lucide-react'

const heroSlides = [
  {
    image: '/sliders/nation-wide-delivery.png',
    alt: 'Nationwide delivery of auto spare parts across Nigeria',
    eyebrow: 'TRUSTED • VERIFIED • NATIONWIDE',
    title: "Nigeria's Trusted Marketplace",
    highlight: 'for Auto Spare Parts',
    desc: 'Buy genuine and quality auto spare parts from verified vendors across Nigeria. Compare prices and get your parts delivered to your preferred location.',
    buttonText: 'Shop Now',
    route: '/products',
  },
  {
    image: '/sliders/happy-vendor.png',
    alt: 'Verified Motorpart vendor serving customers from an auto parts store',
    eyebrow: 'JOIN MOTORPART • GROW YOUR BUSINESS',
    title: 'Become a Vendor Today',
    highlight: 'Reach More Customers',
    desc: 'List your auto spare parts, connect with buyers and grow your business on Nigeria’s trusted auto parts marketplace.',
    buttonText: 'Become a Vendor',
    route: '/signup',
  },
  {
    image: '/sliders/customer-using-app.png',
    alt: 'Customer using Motorpart to find and order auto spare parts',
    eyebrow: 'FAST • EASY • RELIABLE',
    title: 'Find the Right Part',
    highlight: 'at the Right Place',
    desc: 'Search trusted vendors, compare products and order the right auto spare parts quickly and securely.',
    buttonText: 'Start Searching',
    route: '/products',
  },
]

export function Hero() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const router = useRouter()

  const nextSlide = useCallback(
    () => setCurrentSlide((prev) => (prev + 1) % heroSlides.length),
    [],
  )

  const prevSlide = useCallback(
    () =>
      setCurrentSlide(
        (prev) => (prev - 1 + heroSlides.length) % heroSlides.length,
      ),
    [],
  )

  useEffect(() => {
    const timer = setInterval(nextSlide, 8000)
    return () => clearInterval(timer)
  }, [nextSlide])

  const slide = heroSlides[currentSlide]

  return (
    <section className="relative min-h-[590px] overflow-hidden bg-slate-950 font-sans">
      {heroSlides.map((item, index) => (
        <div
          key={item.image}
          className={`absolute inset-0 transition-opacity duration-700 ${
            currentSlide === index ? 'opacity-100' : 'opacity-0'
          }`}
          aria-hidden={currentSlide !== index}
        >
          <Image
            src={item.image}
            alt={item.alt}
            fill
            priority={index === 0}
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-950/45 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/25 via-transparent to-transparent" />
        </div>
      ))}

      <div className="relative z-10 mx-auto flex min-h-[590px] max-w-7xl items-center px-5 py-14 sm:px-8 lg:px-10">
        <div className="max-w-3xl text-white">
          <span className="inline-flex rounded-full border border-orange-300/50 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-orange-100 backdrop-blur-sm">
            {slide.eyebrow}
          </span>

          <h1 className="mt-5 text-4xl font-extrabold leading-[1.04] tracking-tight sm:text-5xl lg:text-6xl">
            {slide.title}
            <span className="block text-orange-500">{slide.highlight}</span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-100 sm:text-lg">
            {slide.desc}
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              onClick={() => router.push(slide.route)}
              className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3.5 font-bold text-white shadow-lg transition hover:bg-orange-600"
            >
              <Search className="h-5 w-5" />
              {slide.buttonText}
              <ChevronRight className="h-5 w-5" />
            </button>

            <button
              onClick={() => router.push('/signup')}
              className="inline-flex items-center gap-2 rounded-xl border border-white/70 bg-white/10 px-6 py-3.5 font-bold text-white backdrop-blur transition hover:bg-white hover:text-slate-900"
            >
              Become a Vendor
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-9 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              [ShieldCheck, 'Verified Vendors'],
              [WalletCards, 'Money Back Protection'],
              [LockKeyhole, 'Secure Payments'],
              [Truck, 'Nationwide Delivery'],
            ].map(([Icon, label]: any) => (
              <div
                key={label}
                className="flex items-center gap-2 text-sm font-semibold text-white"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-700/95 shadow-sm">
                  <Icon className="h-5 w-5" />
                </span>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <button
        onClick={prevSlide}
        aria-label="Previous slide"
        className="absolute left-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-orange-500"
      >
        <ChevronLeft />
      </button>

      <button
        onClick={nextSlide}
        aria-label="Next slide"
        className="absolute right-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-orange-500"
      >
        <ChevronRight />
      </button>

      <div className="absolute bottom-6 left-0 right-0 z-20 flex justify-center gap-2">
        {heroSlides.map((item, index) => (
          <button
            key={item.image}
            onClick={() => setCurrentSlide(index)}
            aria-label={`Go to slide ${index + 1}`}
            className={`h-2 rounded-full transition-all ${
              currentSlide === index ? 'w-9 bg-orange-500' : 'w-2 bg-white/50'
            }`}
          />
        ))}
      </div>
    </section>
  )
}
