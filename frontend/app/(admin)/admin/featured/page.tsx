"use client";

import { useState } from 'react';
import { Mail, Star, XCircle, Store, Loader2, Search } from 'lucide-react';
import { toast, Toaster } from 'sonner';
import {
  useFeaturedVendors,
  useFeatureVendorByEmail,
  useUnfeatureVendor
} from '@/hooks/fetch/use-admin-featured';

export default function FeaturedVendorsPage() {
  const [email, setEmail] = useState('');

  const { data: featuredVendors = [], isLoading } = useFeaturedVendors();
  const featureVendor = useFeatureVendorByEmail();
  const unfeatureVendor = useUnfeatureVendor();

  const handleFeatureSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return toast.error("Please enter an email address");

    const tid = toast.loading("Featuring vendor...");
    featureVendor.mutate(email, {
      onSuccess: () => {
        toast.success("Vendor featured successfully!", { id: tid });
        setEmail(''); // Clear input
      },
     onError: (error: any) => {
  const response = error?.response?.data;

  const message =
    response?.message || "Failed to feature vendor";

  const reasons = Array.isArray(response?.reasons)
    ? response.reasons
    : [];

  if (reasons.length > 0) {
    toast.error(message, {
      id: tid,
      description: reasons.map((reason: string) => `• ${reason}`).join("\n"),
    });
  } else {
    toast.error(message, { id: tid });
  }
},
    });
  };

  const handleUnfeature = (vendorProfileId: string) => {
    if (confirm("Are you sure you want to remove this vendor from the featured list?")) {
      const tid = toast.loading("Removing vendor...");
      unfeatureVendor.mutate(vendorProfileId, {
        onSuccess: () => toast.success("Vendor unfeatured.", { id: tid }),
        onError: () => toast.error("Failed to unfeature vendor.", { id: tid }),
      });
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <Toaster position="top-right" richColors />

      {/* HEADER */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Star className="w-6 h-6 text-tcolor fill-tcolor" /> Featured Vendors
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Highlight specific vendors to appear on the storefront's featured section.
        </p>
      </div>

      {/* ADD FEATURED VENDOR FORM */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
        <h2 className="text-lg font-bold text-slate-800 mb-4">Add to Featured</h2>
        <form onSubmit={handleFeatureSubmit} className="flex flex-col md:flex-row gap-4 max-w-2xl">
          <div className="relative flex-1">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter vendor's email address..."
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-tcolor transition-all"
              required
            />
          </div>
          <button
            type="submit"
            disabled={featureVendor.isPending}
            className="bg-slate-900 text-white font-bold py-3 px-8 rounded-xl hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 shrink-0"
          >
            {featureVendor.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Feature Vendor'}
          </button>
        </form>
      </div>

      {/* CURRENTLY FEATURED TABLE */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
          <h2 className="text-lg font-bold text-slate-800">Currently Featured ({featuredVendors.length})</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 font-bold tracking-wider uppercase text-[10px]">Shop Name</th>
                <th className="px-6 py-4 font-bold tracking-wider uppercase text-[10px]">Owner Email</th>
                <th className="px-6 py-4 font-bold tracking-wider uppercase text-[10px]">Profile Status</th>
                <th className="px-6 py-4 font-bold tracking-wider uppercase text-[10px] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                [1, 2, 3].map((i) => (
                  <tr key={i}>
                    <td className="px-6 py-4"><div className="w-40 h-4 bg-slate-200 animate-pulse rounded" /></td>
                    <td className="px-6 py-4"><div className="w-48 h-4 bg-slate-200 animate-pulse rounded" /></td>
                    <td className="px-6 py-4"><div className="w-24 h-4 bg-slate-200 animate-pulse rounded" /></td>
                    <td className="px-6 py-4 text-right"><div className="w-20 h-8 bg-slate-200 animate-pulse rounded ml-auto" /></td>
                  </tr>
                ))
              ) : featuredVendors.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center">
                      <Search className="w-10 h-10 text-slate-300 mb-3" />
                      <p className="italic">No vendors are currently featured.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                featuredVendors.map((profile: any) => {
                  const shop = profile.user?.shop;

                  return (
                    <tr key={profile.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center text-tcolor">
                            <Store className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-bold text-slate-900">{shop?.businessName || 'No Shop Name'}</p>
                            <p className="text-xs text-slate-500">Shop #{shop?.shopNumber || 'N/A'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-600">
                        {profile.user?.email}
                      </td>
                      <td className="px-6 py-4">
                        {profile.verified ? (
                          <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-1 rounded text-xs font-bold uppercase tracking-wider">Verified</span>
                        ) : (
                          <span className="bg-slate-100 text-slate-500 border border-slate-200 px-2 py-1 rounded text-xs font-bold uppercase tracking-wider">Unverified</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleUnfeature(profile.id)}
                          disabled={unfeatureVendor.isPending}
                          className="px-4 py-2 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors flex items-center gap-1.5 ml-auto disabled:opacity-50"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Unfeature
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}