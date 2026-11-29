import Link from "next/link";

export default function ComingSoonPage() {
  return (
    <main className="min-h-[70vh] bg-slate-50">
      <div className="motor-section flex min-h-[70vh] items-center justify-center py-16">
        <div className="motor-card w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm md:p-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-motor-green/10 text-3xl">
            🚧
          </div>

          <h1 className="mt-6 text-3xl font-extrabold text-motor-navy md:text-4xl">
            Coming Soon
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-slate-600">
            This page is currently under development. We are working to bring
            you a better Motorpart experience.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className="rounded-xl bg-motor-green px-6 py-3 text-sm font-bold text-white transition hover:opacity-90"
            >
              Back to Home
            </Link>

            <Link
              href="/vendors"
              className="rounded-xl border border-slate-300 px-6 py-3 text-sm font-bold text-motor-navy transition hover:bg-slate-50"
            >
              Browse Vendors
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
