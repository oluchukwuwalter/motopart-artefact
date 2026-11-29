
import { aboutstart, aboutValue } from '@/lib/constants/globalconstants';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function AboutUs() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans overflow-hidden">
      <section className="relative pt-24 pb-32 bg-slate-950 text-white overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#4c2882_1px,transparent_1px)] bg-size-[32px_32px] opacity-[0.15]" />
        <div className="container max-w-7xl md:w-[85vw] m-auto mx-auto px-6 relative z-10 animate-in fade-in duration-1000 slide-in-from-bottom-8">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6">
              Driving the Future of <span className="">Auto Parts</span> Procurement.
            </h1>
            <p className="text-lg md:text-xl text-slate-300 leading-relaxed max-w-2xl">
              We are building the digital infrastructure for the automotive spare parts industry. Connecting verified vendors with buyers through high-precision inventory and seamless market lanes.
            </p>
          </div>
        </div>
      </section>
      <section className="py-24 md:w-[85vw] m-auto bg-white">
        <div className="container max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

            <div className="animate-in fade-in slide-in-from-bottom-10 duration-700">
              <h2 className="text-sm font-bold tracking-widest text-btnbg uppercase mb-3">Our Story</h2>
              <h3 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6">
                Bridging the Gap in a Fragmented Market
              </h3>
              <div className="space-y-4 text-slate-600 leading-relaxed">
                <p>
                  For years, finding genuine automotive spare parts has been a game of chance. Buyers face opaque pricing and uncertain quality, while legitimate vendors struggle to reach customers beyond their physical market lanes.
                </p>
                <p>
                  We created this platform to digitize the traditional spare parts market. By organizing vendors into virtual markets and lanes, we bring the sprawling offline ecosystem into a unified, searchable, and verified online hub.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {aboutstart.map((stat, idx) => (
                <div
                  key={idx}
                  className="bg-slate-50 p-6 rounded-2xl border border-slate-100 text-center animate-in fade-in zoom-in duration-500"
                  style={{ animationDelay: `${(idx + 1) * 150}ms`, animationFillMode: 'both' }}
                >
                  <div className="text-3xl font-extrabold text-slate-900 mb-1">{stat.value}</div>
                  <div className="text-sm font-medium text-slate-500">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="py-24 md:w-[85vw] m-auto bg-slate-50">
        <div className="container max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Our Core Protocols</h2>
            <p className="text-slate-600">The principles that power our marketplace architecture.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {aboutValue.map((v, i) => (
              <div
                key={i}
                className="bg-white p-8 rounded-4xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow animate-in fade-in slide-in-from-bottom-8 duration-700"
                style={{ animationDelay: `${(i + 1) * 200}ms`, animationFillMode: 'both' }}
              >
                <div className={`w-14 h-14 ${v.bg} rounded-2xl flex items-center justify-center mb-6`}>
                  <v.icon className={`w-7 h-7 ${v.color}`} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{v.title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="container max-w-5xl mx-auto px-6">
          <div className="bg-btnbg rounded-[2.5rem] p-8 md:p-12 text-center text-white relative overflow-hidden animate-in fade-in zoom-in duration-700">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-125 h-125 bg-purple-500/30 blur-[100px] rounded-full pointer-events-none" />

            <div className="relative z-10">
              <h2 className="text-2xl md:text-4xl font-bold mb-4">Ready to join the network?</h2>
              <p className="text-purple-100 text-base md:text-lg mb-6 max-w-xl mx-auto-balance">
                Whether you are looking to source high-quality parts or want to list your shop in our virtual lanes, getting started takes less than 2 minutes.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href="/signup"
                  className="w-full sm:w-auto bg-white text-btnbg px-6 py-3 rounded-full font-bold hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
                >
                  Get Started <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}