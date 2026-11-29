"use client";

import { useState } from 'react';
import { useParams } from 'next/navigation';
import {
    MapPin, ShieldCheck, Phone, User, X, Store,
    Hash, Package, AlertTriangle, Lock,
    Mail
} from 'lucide-react';
import Link from 'next/link';
import { usePublicInventoryDetails, usePublicShopDetails } from '@/hooks/fetch/use-public';
import { ItemDetailsModal } from '@/components/shared/ItemDetailModal';
import { useAuth } from '@/context/auth-context';

export default function PublicVendorProfile() {
    const params = useParams();
    const shopId = params?.vendorId as string;

    // --- AUTH STATE ---
    const { user: currentUser } = useAuth();
    const isAuthenticated = !!currentUser;

    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
    const [showAuthDialog, setShowAuthDialog] = useState(false);
    const [currentGalleryIndex, setCurrentGalleryIndex] = useState(0);

    const { data: pageData, isLoading, isError } = usePublicShopDetails(shopId);
    const { data: modalDetails, isLoading: isModalLoading } = usePublicInventoryDetails(selectedItemId);

    if (isError || (!isLoading && !pageData?.shop)) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 max-w-md w-full">
                    <div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <AlertTriangle className="w-8 h-8" />
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900 mb-2">Shop Not Found</h1>
                    <p className="text-slate-500 mb-6">
                        We couldn't find a shop matching this ID.
                    </p>
                    <Link href="/" className="inline-block bg-slate-900 text-white font-bold py-3 px-6 rounded-xl hover:bg-slate-800 transition-colors">
                        Return to Homepage
                    </Link>
                </div>
            </div>
        );
    }

    const shop = pageData?.shop ?? { galleryImages: ["", "", ""], bizPhone: "" };
    const profile = pageData?.profile ?? {};
    const vendorUser = pageData?.user ?? pageData?.shop?.user ?? profile?.user ?? {};
    const activeMarket = pageData?.market ?? {};
    const activeLane = pageData?.lane ?? {};
    const inventory: any[] = pageData?.inventory || [];

    const groupedInventory = inventory.reduce((acc, item) => {
        const subCatName = item.globalItem?.subCategory?.name || "Uncategorized";
        if (!acc[subCatName]) acc[subCatName] = [];
        acc[subCatName].push(item);
        return acc;
    }, {} as Record<string, any[]>);

    const relatedItems = inventory
        .filter((i: any) => i.id !== selectedItemId)
        .slice(0, 4)
        .map((i: any) => ({ ...i, globalName: i.globalItem?.name }));

    const formatNaira = (amount: number) => {
        return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(amount);
    };

    const handleGalleryScroll = (e: React.UIEvent<HTMLDivElement>) => {
        const container = e.currentTarget;
        const index = Math.round(container.scrollLeft / container.clientWidth);
        setCurrentGalleryIndex(index);
    };

    return (
        <div className="min-h-screen md:-mt-8 bg-slate-50 pb-24 font-sans text-slate-900 relative">
            {showAuthDialog && (
                <div className="fixed inset-0 z-200 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl relative animate-in zoom-in-95 duration-200">
                        <button
                            onClick={() => setShowAuthDialog(false)}
                            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="w-16 h-16 bg-amber-50 text-amber-500 rounded-full flex items-center justify-center mb-6 mx-auto">
                            <Lock className="w-8 h-8" />
                        </div>

                        <h2 className="text-2xl font-bold text-center text-slate-900 mb-2">Login Required</h2>
                        <p className="text-center text-sm text-slate-500 mb-8 leading-relaxed">
                            To protect our vendors from spam, please sign in or create a free account to view direct contact details.
                        </p>

                        <div className="flex flex-col gap-3">
                            <Link
                                href="/signin"
                                className="w-full flex items-center justify-center py-3.5 bg-brand hover:bg-[#8a4a1c] text-white rounded-xl font-bold transition-colors shadow-md"
                            >
                                Sign In
                            </Link>
                            <Link
                                href="/signup"
                                className="w-full flex items-center justify-center py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors"
                            >
                                Create an Account
                            </Link>
                        </div>
                    </div>
                </div>
            )}

            <ItemDetailsModal
                isOpen={!!selectedItemId}
                isLoading={isModalLoading}
                onClose={() => setSelectedItemId(null)}
                item={modalDetails?.inventoryItem || null}
                globalItem={modalDetails?.globalItem || null}
                shop={modalDetails?.shop || null}
                market={modalDetails?.market || null}
                relatedItems={relatedItems}
                onSelectItem={setSelectedItemId}
                formatNaira={formatNaira}
                onContact={(method) => {
                    if (!isAuthenticated) {
                        setShowAuthDialog(true);
                    } else {
                        alert(`Contacting ${shop?.businessName} via ${method}...`);
                    }
                }}
            />

            {selectedImage && (
                <div className="fixed inset-0 z-100 bg-slate-900/95 flex items-center justify-center p-4 cursor-pointer" onClick={() => setSelectedImage(null)}>
                    <button className="absolute top-6 right-6 text-white"><X className="w-8 h-8" /></button>
                    <img src={selectedImage} className="max-h-full max-w-full object-contain rounded-lg" alt="Full view" />
                </div>
            )}

            <div className="h-48 border-b border-slate-200 bg-white" style={{ backgroundImage: "url('/bgimage.jpg')", backgroundSize: "cover", backgroundPosition: "center" }} />

            <main className="max-w-6xl mx-auto px-6 -mt-32 relative z-0">
                <div className="grid lg:grid-cols-12 gap-8">
                    <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28 self-start z-10">
                        <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200 shadow-xl text-center">
                            {isLoading ? (
                                <div className="w-32 h-32 mx-auto -mt-20 mb-4 rounded-full bg-slate-200 animate-pulse" />
                            ) : (
                                <div className="relative w-32 h-32 mx-auto -mt-20 mb-6 ring-4 ring-white rounded-full bg-slate-100 shadow-lg overflow-hidden">
                                    {profile?.profileImage ? (
                                        <img src={profile.profileImage} className="w-full h-full object-cover rounded-full cursor-pointer hover:scale-105 transition-transform duration-300" onClick={() => setSelectedImage(profile.profileImage)} />
                                    ) : (
                                        <User className="w-full h-full p-6 text-slate-300" />
                                    )}
                                </div>
                            )}

                            <div className="text-left">
                                <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 mb-4 px-1">
                                    Profile Details
                                </h3>

                                {isLoading ? (
                                    <div className="space-y-3 px-1">
                                        <div className="h-4 bg-slate-100 animate-pulse rounded w-3/4" />
                                        <div className="h-4 bg-slate-100 animate-pulse rounded w-full" />
                                    </div>
                                ) : (
                                    <div className="bg-linear-to-b from-white to-slate-50 border border-slate-200 rounded-2xl p-6 mt-4 text-center shadow-sm relative overflow-hidden group">
                                        <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-transparent via-btnbg to-transparent group-hover:via-btnbg/60 transition-all duration-500" />

                                        <div className="flex flex-col items-center gap-1.5 mb-3">
                                            <span className="text-[10px] font-bold uppercase tracking-widest text-[#d2834b] bg-orange-50 border border-orange-100 px-3 py-1 rounded-full shadow-sm">
                                                CEO / Founder
                                            </span>
                                            <h4 className="text-xl font-extrabold text-slate-900 tracking-tight">
                                                {vendorUser?.firstName || vendorUser?.lastName
                                                    ? `${vendorUser?.firstName || ''} ${vendorUser?.lastName || ''}`.trim()
                                                    : 'Unnamed Vendor'}
                                            </h4>
                                        </div>

                                        <div className="flex items-center justify-center gap-1.5">
                                            {profile?.lga || profile?.state ? (
                                                <p className="text-sm font-medium text-slate-600 flex items-center gap-1.5 bg-white border border-slate-100 px-3 py-1.5 rounded-lg shadow-sm">
                                                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Origin</span>
                                                    <span className="w-1 h-1 rounded-full bg-slate-300" />
                                                    <span className="text-slate-800">
                                                        {profile?.lga ? `${profile.lga}, ` : ''}{profile?.state || ''}
                                                    </span>
                                                </p>
                                            ) : (
                                                <span className="text-sm italic text-slate-400 bg-slate-100/50 px-3 py-1 rounded-lg">Location not provided</span>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </aside>
                    <section className="lg:col-span-8 space-y-6">
                        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                            {isLoading ? (
                                <div className="space-y-4"><div className="h-8 bg-slate-200 animate-pulse rounded w-1/2" /><div className="h-6 bg-slate-200 animate-pulse rounded w-1/3" /></div>
                            ) : (
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 border-b border-slate-100 pb-6">
                                    <div>
                                        <h1 className="text-2xl font-bold flex items-center gap-2 text-slate-900">
                                            {shop?.businessName || "Unnamed Shop"}
                                            {profile?.verified && (
                                                <span title="Verified Vendor" className="flex items-center">
                                                    <ShieldCheck className="w-5 h-5 text-green-500" />
                                                </span>
                                            )}
                                        </h1>
                                        <div className="flex items-center gap-1 text-sm text-slate-600 font-medium bg-orange-50 w-max px-3 py-1 rounded-full border border-orange-100 mt-2">
                                            <MapPin className="w-4 h-4 text-[#d2834b]" />
                                            <span>{activeMarket?.name || "No Market Selected"},</span>
                                            <span>{activeMarket?.state || "No Market Selected"}</span>
                                        </div>
                                    </div>

                                    <div className="space-y-2 bg-slate-50 p-3 rounded-lg border border-slate-100 w-full sm:w-auto">
                                        <div className="flex items-center gap-2 text-sm text-slate-600">
                                            <Hash className="w-4 text-slate-400" /> Lane: {activeLane?.name || "N/A"}, No: {shop?.shopNumber || "N/A"}
                                        </div>

                                        {isAuthenticated ? (
                                            <div className="flex items-center gap-2 text-sm text-slate-600 font-mono font-medium">
                                                <Phone className="w-4 text-slate-400" />
                                                {shop?.bizPhone || "Not Provided"}
                                            </div>
                                        ) : (
                                            <div
                                                onClick={() => setShowAuthDialog(true)}
                                                className="flex items-center gap-2 text-sm text-amber-600 cursor-pointer group"
                                            >
                                                <Lock className="w-4 h-4 text-amber-500 group-hover:scale-110 transition-transform shrink-0" />
                                                <span className="font-mono font-semibold tracking-widest text-slate-400">
                                                    +234 ••• ••••
                                                </span>
                                                <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-50 border border-amber-200 px-2 py-0.5 rounded text-amber-600 group-hover:bg-amber-100 transition-colors">
                                                    View
                                                </span>
                                            </div>
                                        )}
                                        {isAuthenticated ? (<div className="flex items-center gap-2 text-sm text-slate-600">
                                            <Mail className="w-4 h-4 text-slate-400" /> {shop?.bizEmail || "No Email"}
                                        </div>) : (
                                            <div className="flex items-center gap-2 text-sm text-amber-600 cursor-pointer group">
                                                <Lock className="w-4 h-4 text-amber-500 group-hover:scale-110 transition-transform shrink-0" />
                                                <span className="font-mono font-semibold tracking-widest text-slate-400">
                                                    ••• ••••com
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                            <h2 className="text-xs font-bold uppercase tracking-widest text-[#d2834b] mb-4">Shop Gallery ({currentGalleryIndex + 1}/3)</h2>
                            <div onScroll={handleGalleryScroll} className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 scrollbar-none sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0">
                                {[0, 1, 2].map((i) => (
                                    <div key={i} className="h-40 w-full shrink-0 snap-center border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center relative bg-slate-50 overflow-hidden sm:w-auto sm:shrink sm:snap-align-none">
                                        {isLoading ? (
                                            <div className="w-full h-full bg-slate-200 animate-pulse" />
                                        ) : shop?.galleryImages?.[i] ? (
                                            <img src={shop.galleryImages[i]} className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform duration-300" onClick={() => setSelectedImage(shop.galleryImages[i])} alt="Gallery item" />
                                        ) : (
                                            <div className="text-slate-300 flex flex-col items-center">
                                                <Store className="w-6 h-6 mb-2 opacity-30" />
                                                <span className="text-[10px] font-medium uppercase tracking-wider">Empty</span>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                            <div className="flex items-center gap-2 mb-6 border-b border-slate-100 pb-4">
                                <Package className="w-5 h-5 text-[#d2834b]" />
                                <h2 className="text-lg font-bold text-slate-800">Shop Inventory</h2>
                            </div>

                            {isLoading ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                                    {[1, 2, 3].map((i) => <div key={i} className="h-24 bg-slate-200 animate-pulse rounded-xl" />)}
                                </div>
                            ) : inventory.length === 0 ? (
                                <div className="text-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                                    <Package className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                                    <p className="text-sm text-slate-500 font-medium">No items in inventory yet.</p>
                                </div>
                            ) : (
                                <div className="space-y-8">
                                    {Object.entries(groupedInventory).map(([subCategory, items]) => (
                                        <div key={subCategory} className="space-y-3">
                                            <h3 className="text-sm font-bold uppercase tracking-widest text-slate-500 bg-slate-100 inline-block px-3 py-1 rounded-md">{subCategory}</h3>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                                                {(items as any[]).map((item: any, idx: number) => (
                                                    <div
                                                        key={item.id || idx}
                                                        onClick={() => setSelectedItemId(item.id)}
                                                        className="border border-slate-200 rounded-xl p-4 flex gap-3 items-center hover:border-[#d2834b] transition-colors bg-white shadow-sm cursor-pointer group"
                                                    >
                                                        <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center shrink-0">
                                                            {item.image ? <img src={item.image} alt={item.globalItem?.name} className="w-full h-full object-cover rounded-lg group-hover:scale-105 transition-transform" /> : <Package className="w-5 h-5 text-slate-400" />}
                                                        </div>
                                                        <div className="overflow-hidden">
                                                            <p className="text-sm font-bold text-slate-800 truncate group-hover:text-[#d2834b] transition-colors" title={item.globalItem?.name || "Unnamed Item"}>{item.globalItem?.name || "Unnamed Item"}</p>
                                                            {item.price && <p className="text-xs font-semibold text-[#d2834b] mt-1">₦{Number(item.price).toLocaleString()}</p>}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </section>
                </div>
            </main>
        </div>
    );
}