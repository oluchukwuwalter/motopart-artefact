"use client";

import { useState } from 'react';
import Link from 'next/link';
import { 
  Map, MapPin, Navigation, Store, ChevronRight, 
  ArrowLeft, PhoneCall, MessageCircle, Mail, Loader2 
} from 'lucide-react';
import { 
  usePublicMarkets, 
  usePublicLanes, 
  usePublicShopsByLane 
} from '@/hooks/fetch/use-public'; 

export default function MarketsWizardPage() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedMarket, setSelectedMarket] = useState<any>(null);
  const [selectedLane, setSelectedLane] = useState<any>(null);

  // --- DATA FETCHING (Infinite Queries) ---
  const { 
    data: marketsData, 
    isLoading: loadingMarkets, 
    fetchNextPage: fetchMoreMarkets, 
    hasNextPage: hasMoreMarkets, 
    isFetchingNextPage: fetchingMoreMarkets 
  } = usePublicMarkets();

  const { 
    data: lanesData, 
    isLoading: loadingLanes,
    fetchNextPage: fetchMoreLanes,
    hasNextPage: hasMoreLanes,
    isFetchingNextPage: fetchingMoreLanes
  } = usePublicLanes(selectedMarket?.id);

  const { 
    data: shopsData, 
    isLoading: loadingShops,
    fetchNextPage: fetchMoreShops,
    hasNextPage: hasMoreShops,
    isFetchingNextPage: fetchingMoreShops
  } = usePublicShopsByLane(selectedLane?.id);

  const extractData = (page: any) => Array.isArray(page) ? page : (page?.data || []);

  const markets = marketsData?.pages.flatMap(extractData).filter(Boolean) || [];
  const lanes = lanesData?.pages.flatMap(extractData).filter(Boolean) || [];
  const shops = shopsData?.pages.flatMap(extractData).filter(Boolean) || [];

  // --- NAVIGATION HANDLERS ---
  const handleSelectMarket = (market: any) => {
    setSelectedMarket(market);
    setStep(2);
  };

  const handleSelectLane = (lane: any) => {
    setSelectedLane(lane);
    setStep(3);
  };

  const handleBack = () => {
    if (step === 3) {
      setSelectedLane(null);
      setStep(2);
    } else if (step === 2) {
      setSelectedMarket(null);
      setStep(1);
    }
  };

  const getContactIcon = (method: string) => {
    switch (method) {
      case 'WHATSAPP': return <MessageCircle className="w-4 h-4" />;
      case 'EMAIL': return <Mail className="w-4 h-4" />;
      default: return <PhoneCall className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 font-sans">
      <div className="container max-w-6xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight mb-4">
            Market Directory
          </h1>
          
          <div className="flex items-center text-sm font-medium text-slate-500 overflow-x-auto pb-2 whitespace-nowrap">
            <button 
              onClick={() => { setStep(1); setSelectedMarket(null); setSelectedLane(null); }}
              className={`hover:text-btnbg transition-colors ${step === 1 ? 'text-btnbg font-bold' : ''}`}
            >
              All Markets
            </button>
            
            {step >= 2 && selectedMarket && (
              <>
                <ChevronRight className="w-4 h-4 mx-2 text-slate-300 shrink-0" />
                <button 
                  onClick={() => { setStep(2); setSelectedLane(null); }}
                  className={`hover:text-btnbg transition-colors ${step === 2 ? 'text-btnbg font-bold' : ''}`}
                >
                  {selectedMarket.name}
                </button>
              </>
            )}
            
            {step === 3 && selectedLane && (
              <>
                <ChevronRight className="w-4 h-4 mx-2 text-slate-300 shrink-0" />
                <span className="text-btnbg font-bold">{selectedLane.name}</span>
              </>
            )}
          </div>
        </div>

        {step > 1 && (
          <button 
            onClick={handleBack}
            className="mb-6 flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-slate-900 transition-colors bg-white border border-slate-200 px-4 py-2 rounded-full shadow-sm w-max"
          >
            <ArrowLeft className="w-4 h-4" /> 
            Back to {step === 3 ? 'Lanes' : 'Markets'}
          </button>
        )}

        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {loadingMarkets ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-40 bg-slate-200 animate-pulse rounded-2xl" />)}
              </div>
            ) : markets.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {markets.map((market: any) => (
                    <div 
                      key={market.id}
                      onClick={() => handleSelectMarket(market)}
                      className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-btnbg/30 cursor-pointer transition-all group flex flex-col"
                    >
                      <div className="w-12 h-12 bg-orange-50 text-btnbg rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Map className="w-6 h-6" />
                      </div>
<h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-btnbg transition-colors">{market?.name || "Unnamed Market"}</h3>
                      <p className="text-sm text-slate-500 flex items-start gap-1.5 line-clamp-2 mb-4 flex-1">
                        <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        {market.address}, {market.state}
                      </p>
                      <div className="text-xs font-bold uppercase tracking-widest text-btnbg flex items-center gap-1 mt-auto">
                        View Lanes <ArrowLeft className="w-3 h-3 rotate-180" />
                      </div>
                    </div>
                  ))}
                </div>
                {hasMoreMarkets && (
                  <div className="flex justify-center mt-10">
                    <button 
                      onClick={() => fetchMoreMarkets()}
                      disabled={fetchingMoreMarkets}
                      className="bg-white border border-slate-200 text-slate-700 font-bold py-3 px-8 rounded-full shadow-sm hover:bg-slate-50 transition-colors flex items-center gap-2 disabled:opacity-50"
                    >
                      {fetchingMoreMarkets ? <><Loader2 className="w-4 h-4 animate-spin" /> Loading...</> : 'Load More Markets'}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 border-dashed">
                <p className="text-slate-500 font-medium">No markets available at the moment.</p>
              </div>
            )}
          </div>
        )}
        {step === 2 && selectedMarket && (
          <div className="animate-in fade-in slide-in-from-right-8 duration-500">
            <div className="bg-slate-900 text-white p-8 rounded-3xl mb-8 shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
              <h2 className="text-2xl md:text-3xl font-extrabold mb-2 relative z-10">{selectedMarket.name}</h2>
              <p className="text-slate-400 flex items-center gap-2 relative z-10">
                <MapPin className="w-4 h-4" /> {selectedMarket.address}, {selectedMarket.state}
              </p>
            </div>

            <h3 className="text-lg font-bold text-slate-800 mb-4">Select a Lane</h3>
            
            {loadingLanes ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                 {[1, 2, 3].map(i => <div key={i} className="h-24 bg-slate-200 animate-pulse rounded-xl" />)}
              </div>
            ) : lanes.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {lanes.map((lane: any) => (
                    <div 
                      key={lane.id}
                      onClick={() => handleSelectLane(lane)}
                      className="bg-white p-5 rounded-xl border border-slate-200 hover:border-btnbg cursor-pointer transition-all group flex items-center justify-between shadow-sm hover:shadow-md"
                    >
                      <div>
                        <h4 className="font-bold text-slate-900 group-hover:text-btnbg transition-colors">{lane.name}</h4>
                        {lane.description && <p className="text-xs text-slate-500 mt-1 line-clamp-1">{lane.description}</p>}
                      </div>
                      <Navigation className="w-5 h-5 text-slate-300 group-hover:text-btnbg transition-colors rotate-45" />
                    </div>
                  ))}
                </div>
            
                {hasMoreLanes && (
                  <div className="flex justify-center mt-10">
                    <button 
                      onClick={() => fetchMoreLanes()}
                      disabled={fetchingMoreLanes}
                      className="bg-white border border-slate-200 text-slate-700 font-bold py-3 px-8 rounded-full shadow-sm hover:bg-slate-50 transition-colors flex items-center gap-2 disabled:opacity-50"
                    >
                      {fetchingMoreLanes ? <><Loader2 className="w-4 h-4 animate-spin" /> Loading...</> : 'Load More Lanes'}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <p className="text-slate-500 italic">No active lanes found in this market.</p>
            )}
          </div>
        )}
        {step === 3 && selectedLane && (
          <div className="animate-in fade-in slide-in-from-right-8 duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900">{selectedLane.name}</h2>
                <p className="text-sm text-slate-500 mt-1">Vendors located in this lane</p>
              </div>
            </div>

            {loadingShops ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4].map(i => <div key={i} className="h-48 bg-slate-200 animate-pulse rounded-2xl" />)}
              </div>
            ) : shops.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {shops.map((shop: any) => (
                    <div key={shop.id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col h-full">
                      
                      <div className="flex items-start gap-4 mb-6">
                        <div className="w-14 h-14 bg-slate-100 rounded-full flex items-center justify-center shrink-0 border border-slate-200">
                          <Store className="w-6 h-6 text-slate-400" />
                        </div>
                        <div>
                          <h3 className="font-bold text-lg text-slate-900 leading-tight mb-1">{shop.businessName}</h3>
                          <div className="bg-slate-100 text-slate-600 text-xs font-bold px-2.5 py-1 rounded-md w-max">
                            Shop {shop.shopNumber}
                          </div>
                        </div>
                      </div>

                      <div className="mt-auto space-y-3">
                        <Link 
                          href={`/shop/${shop.id}`}
                          className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 px-4 rounded-xl transition-colors"
                        >
                          <Store className="w-4 h-4" /> View Inventory
                        </Link>
                        
                        <Link 
                          href={`/shop/${shop.id}`}
                          className="w-full flex items-center justify-center gap-2 bg-white border-2 border-slate-100 hover:border-slate-200 text-slate-700 font-bold py-2.5 px-4 rounded-xl transition-colors"
                        >
                          {getContactIcon(shop.preferredContact)} Contact Vendor
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>

                {/* LOAD MORE SHOPS */}
                {hasMoreShops && (
                  <div className="flex justify-center mt-10">
                    <button 
                      onClick={() => fetchMoreShops()}
                      disabled={fetchingMoreShops}
                      className="bg-white border border-slate-200 text-slate-700 font-bold py-3 px-8 rounded-full shadow-sm hover:bg-slate-50 transition-colors flex items-center gap-2 disabled:opacity-50"
                    >
                      {fetchingMoreShops ? <><Loader2 className="w-4 h-4 animate-spin" /> Loading...</> : 'Load More Vendors'}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 border-dashed">
                <Store className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500 font-medium">No vendors registered in this lane yet.</p>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}