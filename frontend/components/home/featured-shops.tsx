"use client";

import Link from 'next/link';
import { ArrowRight, Store, Map, MapPin, Star, Mail } from 'lucide-react';
import { usePublicFeaturedVendors } from '@/hooks/fetch/use-public';


function ShopCard({ shop, market, lane, vendorProfile }: { shop: any, market: any, lane: any, vendorProfile: any }) {
  return (
    <div className="bg-white border rounded-2xl p-6  border-emerald-100 shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col h-full">

      <div className="flex items-center gap-4 mb-6">
        <div className="w-14 h-14 rounded-full overflow-hidden bg-slate-100 border border-slate-200 shrink-0 group-hover:scale-105 transition-transform flex items-center justify-center">
          {vendorProfile?.profileImage ? (
            <img
              src={vendorProfile.profileImage}
              alt={shop?.businessName || 'Shop'}
              className="w-full h-full object-cover"
            />
          ) : (
            <Store className="w-6 h-6 text-slate-300" />
          )}
        </div>

        <div className=' flex gap-1'>
          <h3 className="text-lg font-bold text-emerald-800 transition-colors leading-tight">
            {shop?.businessName || 'Unnamed Shop'}

          </h3>
          <Star className="w-5 h-5 text-yellow-400 fill-yellow-400 relative z-10" />
        </div>
      </div>

      <div className="space-y-3 mb-8 font-semibold flex-1">
        <div className="flex items-start gap-3 text-sm text-slate-600">
          <Map className="w-4 h-4 shrink-0 mt-0.5 text-slate-400" />
          <span className="leading-tight">No {shop?.shopNumber}, {lane?.name || 'Unknown Lane'}</span>
        </div>
        <div className="flex items-start gap-3 text-sm text-slate-600">
          <Store className="w-4 h-4 shrink-0 mt-0.5 text-slate-400" />
          <span className="leading-tight">{market?.name || 'Unknown Market'}</span>
        </div>
        <div className="flex items-start gap-3 text-sm text-slate-600">
          <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-slate-400" />
          <span className="leading-tight">{market?.state || 'Unknown State'}</span>
        </div>
      </div>

      <Link
        href={`/shop/${shop?.id}`}
        className="w-full flex items-center justify-center py-3 bg-emerald-800 text-white hover:bg-orange-600 border border-slate-200 hover:border-transparent rounded-xl transition-all text-xs font-bold uppercase tracking-widest mt-auto shadow-sm"
      >
        Visit Store <ArrowRight className="w-4 h-4 ml-2" />
      </Link>
    </div>
  );
}

export function FeaturedShops() {
  const { data: featuredProfiles = [], isLoading } = usePublicFeaturedVendors();

  return (
    <section className="relative bg-slate-50">
      <div className="bg-slate-50 pt-10 pb-5 md:w-[85vw] mx-auto border-t border-slate-200 overflow-hidden">
        <div className="w-[80vw] mx-auto relative z-10">
          {/* Header */}
          <div className="mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight mb-2">
              Featured Suppliers
            </h2>
            <p className="text-slate-500 text-sm font-semibold uppercase tracking-widest">
              Browse our network of high-performance parts partners
            </p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white border border-slate-200 rounded-2xl p-6 h-62.5 flex flex-col animate-pulse">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-14 h-14 rounded-full bg-slate-200 shrink-0" />
                    <div className="h-6 w-32 bg-slate-200 rounded-md" />
                  </div>
                  <div className="space-y-4 mb-8">
                    <div className="h-4 w-3/4 bg-slate-200 rounded-md" />
                    <div className="h-4 w-1/2 bg-slate-200 rounded-md" />
                  </div>
                  <div className="h-10 w-full bg-slate-200 rounded-xl mt-auto" />
                </div>
              ))}
            </div>
          ) : featuredProfiles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProfiles.map((profile: any) => {
                const shop = profile.user?.shop;
                const market = shop?.market;
                const lane = shop?.lane;

                if (!shop) return null;

                return (
                  <ShopCard
                    key={profile.id}
                    shop={shop}
                    market={market}
                    lane={lane}
                    vendorProfile={profile}
                  />
                );
              })}
            </div>
          ) : (
            <div className="col-span-full bg-white border border-brand/20 rounded-2xl md:rounded-3xl p-6 sm:p-10 md:p-16 text-center shadow-xl relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-1.5 md:h-2 bg-linear-to-r from-emerald-700 to-orange-500" />

              <div className="flex justify-center mb-4 md:mb-6 relative">
                <div className="absolute inset-0 bg-yellow-100 blur-2xl rounded-full opacity-50 group-hover:opacity-80 transition-opacity" />
                <Star className="w-12 h-12 md:w-16 md:h-16 text-yellow-400 fill-yellow-400 relative z-10" />
              </div>

              <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 mb-3 md:mb-4 tracking-tight px-2 md:px-0">
                Want to Reach Thousands of Buyers?
              </h3>

              <p className="text-sm sm:text-base md:text-lg text-slate-600 max-w-2xl mx-auto mb-6 md:mb-8 leading-relaxed px-2 md:px-0">
                Stand out from the crowd! Securing a featured spot puts your inventory directly in front of highly motivated buyers the moment they land on our platform. Boost your visibility, drive more sales, and grow your brand reputation today.
              </p>

              <Link
                href="/#contact"
                className="inline-flex items-center justify-center gap-2 w-full sm:w-auto bg-orange-500 hover:bg-orange-600 text-white px-6 py-3.5 md:px-8 md:py-4 rounded-xl md:rounded-full font-bold text-sm md:text-base transition-all shadow-md hover:shadow-xl hover:-translate-y-0.5"
              >
                <Mail className="w-4 h-4 md:w-5 md:h-5" /> Request a Featured Spot
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}