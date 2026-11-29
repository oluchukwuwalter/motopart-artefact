'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  Search,
  Store,
  MapPin,
  Package,
  BadgeCheck,
  Star,
  X,
} from 'lucide-react';

import {
  usePublicCategories,
  usePublicMarkets,
  usePublicVendors,
} from '@/hooks/fetch/use-public';

type Vendor = {
  id: string;
  businessName: string;
  shopNumber?: string | null;
  bizPhone?: string | null;
  galleryImages?: string[] | null;
  market?: {
    id: string;
    name: string;
    state?: string | null;
  } | null;
  lane?: {
    id: string;
    name: string;
  } | null;
  user?: {
    firstName?: string | null;
    lastName?: string | null;
    vendorProfile?: {
      featured?: boolean;
      verified?: boolean;
      profileImage?: string | null;
    } | null;
  } | null;
  _count?: {
    inventory?: number;
  };
};

export default function VendorsPage() {
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [marketId, setMarketId] = useState('');
  const [categoryId, setCategoryId] = useState('');

  const {
    data: vendorResponse,
    isLoading: vendorsLoading,
    isError: vendorsError,
  } = usePublicVendors(search, marketId, categoryId);

  const { data: categories = [], isLoading: categoriesLoading } =
    usePublicCategories();

  const {
    data: marketsData,
    isLoading: marketsLoading,
  } = usePublicMarkets();

  const vendors: Vendor[] = vendorResponse?.data ?? [];

  const markets = useMemo(() => {
    if (!marketsData?.pages) return [];

    return marketsData.pages.flatMap((page: any) => page.data ?? []);
  }, [marketsData]);

  const hasFilters = Boolean(search || marketId || categoryId);

const featuredVendors = vendors.filter(
  (vendor) => vendor.user?.vendorProfile?.featured === true,
);

const allVendors = hasFilters
  ? vendors
  : vendors.filter(
      (vendor) => vendor.user?.vendorProfile?.featured !== true,
    );

const handleSearch = (e: React.FormEvent) => {
  e.preventDefault();
  setSearch(searchInput.trim());
};

const clearFilters = () => {
  setSearch('');
  setSearchInput('');
  setMarketId('');
  setCategoryId('');
};

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Hero */}
      <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium">
              <Store className="h-4 w-4" />
              Motorpart Vendor Directory
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              Find Trusted Auto Parts Vendors
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
              Discover verified vendors across Nigeria&apos;s major
              auto-parts markets and find the right supplier for your vehicle.
            </p>
          </div>
        </div>
      </section>

      {/* Search and filters */}
      <section className="border-b bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <form
            onSubmit={handleSearch}
            className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_220px_220px_auto]"
          >
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search vendors, shops, markets..."
                className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
              />
            </div>

            <select
              value={marketId}
              onChange={(e) => setMarketId(e.target.value)}
              className="h-12 rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
              disabled={marketsLoading}
            >
              <option value="">All Markets</option>

              {markets.map((market: any) => (
                <option key={market.id} value={market.id}>
                  {market.name}
                </option>
              ))}
            </select>

            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="h-12 rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
              disabled={categoriesLoading}
            >
              <option value="">All Categories</option>

              {categories.map((category: any) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            <button
              type="submit"
              className="h-12 rounded-xl bg-slate-900 px-6 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Search
            </button>
          </form>

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              <X className="h-4 w-4" />
              Clear filters
            </button>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Error */}
        {vendorsError && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
            <p className="font-semibold text-red-700">
              Unable to load vendors.
            </p>
            <p className="mt-1 text-sm text-red-600">
              Please try again shortly.
            </p>
          </div>
        )}

        {/* Loading */}
        {vendorsLoading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        )}

        {!vendorsLoading && !vendorsError && (
          <>
            {/* Featured Vendors */}
            {!hasFilters && featuredVendors.length > 0 && (
              <section>
                <div className="mb-6 flex items-end justify-between gap-4">
                  <div>
                    <div className="mb-2 inline-flex items-center gap-2 text-sm font-semibold text-amber-600">
                      <Star className="h-4 w-4 fill-current" />
                      Featured Vendors
                    </div>

                    <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                      Recommended Vendors
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Verified vendors selected for greater visibility on
                      Motorpart.
                    </p>
                  </div>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {featuredVendors.map((vendor) => (
                    <VendorCard key={vendor.id} vendor={vendor} />
                  ))}
                </div>
              </section>
            )}

            {/* All Vendors */}
            <section className={hasFilters ? '' : 'mt-14'}>
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
  {hasFilters ? 'Search Results' : 'Other Vendors'}
</h2>

                <p className="mt-1 text-sm text-slate-500">
  {allVendors.length === 1
    ? '1 vendor found'
    : `${allVendors.length} vendors found`}
</p>
              </div>

              {allVendors.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                  <Store className="mx-auto h-10 w-10 text-slate-300" />

                  <h3 className="mt-4 text-lg font-semibold text-slate-800">
  {hasFilters ? 'No vendors found' : 'No other vendors found'}
</h3>

<p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
  {hasFilters
    ? 'Try a different search term or remove one of the filters.'
    : ''}
</p>

                  {hasFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="mt-5 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {allVendors.map((vendor) => (
                    <VendorCard key={vendor.id} vendor={vendor} />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}

function VendorCard({ vendor }: { vendor: Vendor }) {
  const profile = vendor.user?.vendorProfile;

  const image =
  vendor.galleryImages?.[0] ||
  profile?.profileImage ||
  null;

  const inventoryCount = vendor._count?.inventory ?? 0;

  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      {/* Vendor image */}
      <div className="relative h-48 overflow-hidden bg-slate-100">
        {image ? (
          <img
            src={image}
            alt={vendor.businessName}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Store className="h-16 w-16 text-slate-300" />
          </div>
        )}

        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          {profile?.featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-3 py-1 text-xs font-bold text-white shadow">
              <Star className="h-3.5 w-3.5 fill-current" />
              Featured
            </span>
          )}

          {profile?.verified && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-800 shadow">
              <BadgeCheck className="h-3.5 w-3.5 text-blue-600" />
              Verified
            </span>
          )}
        </div>
      </div>

      {/* Vendor information */}
      <div className="p-5">
        <h3 className="line-clamp-1 text-lg font-bold text-slate-900">
          {vendor.businessName}
        </h3>

        <div className="mt-3 space-y-2.5 text-sm text-slate-600">
          {vendor.market && (
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />

              <div>
                <p className="font-medium text-slate-800">
                  {vendor.market.name}
                </p>

                {vendor.market.state && (
                  <p className="text-xs text-slate-500">
                    {vendor.market.state}
                  </p>
                )}
              </div>
            </div>
          )}

          {vendor.lane && (
            <div className="flex items-center gap-2">
              <Store className="h-4 w-4 shrink-0 text-slate-400" />
              <span>{vendor.lane.name}</span>
            </div>
          )}

          {vendor.shopNumber && (
            <div className="flex items-center gap-2">
              <span className="w-4 text-center text-xs font-bold text-slate-400">
                #
              </span>
              <span>Shop {vendor.shopNumber}</span>
            </div>
          )}

          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 shrink-0 text-slate-400" />
            <span>
              {inventoryCount}{' '}
              {inventoryCount === 1 ? 'product' : 'products'} available
            </span>
          </div>
        </div>

        <Link
          href={`/shop/${vendor.id}`}
          className="mt-5 flex w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
        >
          View Vendor
        </Link>
      </div>
    </article>
  );
}