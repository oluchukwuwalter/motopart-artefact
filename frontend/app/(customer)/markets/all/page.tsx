"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Search,
  Loader2,
  Store,
} from "lucide-react";
import { usePublicMarkets } from "@/hooks/fetch/use-public";

const extractData = (page: any) =>
  Array.isArray(page) ? page : page?.data || [];

export default function AllMarketsPage() {
  const [search, setSearch] = useState("");
  const [stateFilter, setStateFilter] = useState("");

  const {
    data: marketsData,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = usePublicMarkets();

  const markets =
    marketsData?.pages.flatMap(extractData).filter(Boolean) || [];

  const states = useMemo(() => {
    return Array.from(
      new Set(
        markets
          .map((market: any) => market.state)
          .filter(Boolean)
      )
    ).sort();
  }, [markets]);

  const filteredMarkets = useMemo(() => {
    const term = search.trim().toLowerCase();

    return markets.filter((market: any) => {
      const matchesSearch =
        !term ||
        String(market.name || "").toLowerCase().includes(term) ||
        String(market.address || "").toLowerCase().includes(term) ||
        String(market.state || "").toLowerCase().includes(term);

      const matchesState =
        !stateFilter || market.state === stateFilter;

      return matchesSearch && matchesState;
    });
  }, [markets, search, stateFilter]);

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Hero */}
      <section className="bg-gradient-to-br from-motor-navy via-slate-900 to-motor-green text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <Link
            href="/markets"
            className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Popular Markets
          </Link>

          <div className="max-w-3xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur">
              <Store className="h-4 w-4" />
              Motorpart Market Directory
            </div>

            <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
              Explore All Markets
            </h1>

            <p className="mt-4 text-lg leading-8 text-white/80">
              Search and explore automotive spare parts markets across
              Nigeria. Find a market, discover its vendors and browse
              available parts.
            </p>
          </div>
        </div>
      </section>

      {/* Search / Filter */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="grid gap-4 md:grid-cols-[1fr_220px]">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search markets by name, location or state..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 text-sm font-medium outline-none transition focus:border-motor-green focus:bg-white focus:ring-2 focus:ring-motor-green/10"
              />
            </div>

            <select
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm font-semibold text-slate-700 outline-none focus:border-motor-green focus:bg-white focus:ring-2 focus:ring-motor-green/10"
            >
              <option value="">All States</option>

              {states.map((state: string) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Markets */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-motor-green">
              Market Directory
            </p>

            <h2 className="mt-1 text-3xl font-black tracking-tight text-slate-900">
              All Markets
            </h2>

            <p className="mt-2 text-slate-500">
              {filteredMarkets.length} market
              {filteredMarkets.length === 1 ? "" : "s"} found
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-motor-green" />
          </div>
        ) : filteredMarkets.length > 0 ? (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredMarkets.map((market: any) => (
                <div
                  key={market.id}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-motor-green/30 hover:shadow-lg"
                >
                  <div className="bg-gradient-to-br from-slate-900 to-motor-navy p-6 text-white">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
                      <MapPin className="h-6 w-6" />
                    </div>

                    <h3 className="mt-5 text-xl font-black">
                      {market.name || "Unnamed Market"}
                    </h3>

                    <div className="mt-2 flex items-start gap-2 text-sm text-white/75">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>
                        {market.address || "Location not specified"}
                        {market.state ? `, ${market.state}` : ""}
                      </span>
                    </div>
                  </div>

                  <div className="p-5">
                    {market.description && (
                      <p className="mb-5 line-clamp-2 text-sm leading-6 text-slate-500">
                        {market.description}
                      </p>
                    )}

                    <Link
                      href={`/markets/${market.id}`}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-motor-green px-4 py-3 font-bold text-white transition hover:opacity-90"
                    >
                      View Market Details
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {hasNextPage && !search && !stateFilter && (
              <div className="mt-10 flex justify-center">
                <button
                  type="button"
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 font-bold text-slate-700 shadow-sm transition hover:border-motor-green hover:text-motor-green disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isFetchingNextPage ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Loading...
                    </>
                  ) : (
                    "Load More Markets"
                  )}
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <MapPin className="mx-auto h-10 w-10 text-slate-300" />

            <h3 className="mt-4 text-xl font-bold text-slate-900">
              No markets found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Try a different market name, location or state.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}