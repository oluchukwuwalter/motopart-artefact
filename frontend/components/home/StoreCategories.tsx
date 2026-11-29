import Image from 'next/image'
import Link from 'next/link'

const categories = [
  ['Engine Parts', '/engine.png'],
  ['Brake System', '/brakes.jpg'],
  ['Suspension & Steering', '/suspension.jpg'],
  ['Electrical & Electronics', '/electrical.jpg'],
  ['Filters', '/fuel.jpeg'],
  ['Body Parts', '/lighting.png'],
  ['Lubricants & Fluids', '/cooling.jpeg'],
  ['Accessories', '/shop1.webp'],
]

export default function StoreCategories() {
  return (
    <section className="bg-slate-50 py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="mb-1 text-sm font-bold uppercase tracking-wider text-orange-600">Explore the catalogue</p>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Other Products in Our Store</h2>
            <p className="mt-2 text-slate-600">Browse by category and find the right parts for your vehicle.</p>
          </div>
          <Link href="/products/all" className="hidden font-bold text-emerald-700 hover:text-orange-600 sm:block">View All Categories →</Link>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
          {categories.map(([name, image]) => (
            <Link href="/products/all" key={name} className="group rounded-2xl border border-slate-200 bg-white p-3 text-center shadow-sm transition hover:-translate-y-1 hover:border-orange-300 hover:shadow-md">
              <div className="relative mb-3 aspect-square overflow-hidden rounded-xl bg-slate-100">
                <Image src={image} alt={name} fill className="object-cover transition duration-300 group-hover:scale-105" />
              </div>
              <span className="text-xs font-bold text-slate-700 group-hover:text-emerald-700">{name}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
