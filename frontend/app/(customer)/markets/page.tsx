"use client";

import Link from "next/link";
import {
  ArrowRight,
  MapPin,
  Store,
  Loader2,
  Search,
} from "lucide-react";
import { useMemo, useState } from "react";
import { usePublicMarkets } from "@/hooks/fetch/use-public";

const STATE_ORDER = [
  {
    key: "Lagos",
    label: "Lagos",
    markets: ["ASPAMDA", "Aspanda", "Ladipo"],
  },
  {
    key: "Abuja",
    label: "Abuja / FCT",
    markets: ["Apo Mechanic Village"],
  },
  {
    key: "Enugu",
    label: "Enugu",
    markets: ["Coal Camp", "9th Mile"],
  },
  {
    key: "Anambra",
    label: "Anambra",
    markets: ["Nnewi", "Mgbuka"],
  },
  {
    key: "Abia",
    label: "Abia",
    markets: ["Aba"],
  },
  {
    key: "Rivers",
    label: "Rivers",
    markets: ["Port Harcourt"],
  },
];

const extractData = (page: any) =>
  Array.isArray(page) ? page : page?.data || [];

function normalize(value: unknown) {
  return String(value || "").trim().toLowerCase();
}

function matchesState(market: any, stateKey: string) {
  const state = normalize(market.state);

  if (stateKey === "Abuja") {
    return state.includes("abuja") || state.includes("fct");
  }

  return state.includes(normalize(stateKey));
}

function getPreferredMarkets(
  markets: any[],
  preferredNames: string[],
) {
  const used = new Set<string>();
  const result: any[] = [];

  // First place the preferred markets in the requested order.
  for (const preferredName of preferredNames) {
    const match = markets.find((market: any) => {
      if (!market?.id || used.has(market.id)) return false;

      return normalize(market.name).includes(
        normalize(preferredName),
      );
    });

    if (match) {
      used.add(match.id);
      result.push(match);
    }
  }

  // Then add any additional markets in that state.
  for (const market of markets) {
    if (!market?.id || used.has(market.id)) continue;

    used.add(market.id);
    result.push(market);
  }

  return result;
}

export default function MarketsPage() {
  const [search, setSearch] = useState("");

  const {
    data: marketsData,
    isLoading,
  } = usePublicMarkets(50);

  const markets =
    marketsData?.pages.flatMap(extractData).filter(Boolean) || [];

  const stateSections = useMemo(() => {
    return STATE_ORDER.map((state) => {
      const stateMarkets = markets.filter((market: any) =>
        matchesState(market, state.key)
      );

      return {
        ...state,
        markets: getPreferredMarkets(
          stateMarkets,
          state.markets
        ),
      };
    }).filter((section) => section.markets.length > 0);
  }, [markets]);

  const searchResults = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return [];

    return markets.filter((market: any) => {
      return (
        normalize(market.name).includes(term) ||
        normalize(market.address).includes(term) ||
        normalize(market.state).includes(term)
      );
    });
  }, [markets, search]);

  return (
    <main className="min-h-screen bg-slate-50">

      {/* Hero */}
      <section className="bg-gradient-to-br from-motor-navy via-slate-900 to-motor-green text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-3xl">

            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur">
              <Store className="h-4 w-4" />
              Motorpart Market Directory
            </div>

            <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
              Find Auto Parts Markets Across Nigeria
            </h1>

            <p className="mt-4 text-lg leading-8 text-white/80">
              Discover major automotive spare parts markets,
              explore verified vendors and find the parts you need.
            </p>

          </div>
        </div>
      </section>

      {/* Search / View All */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">

          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

            <div className="relative w-full md:max-w-xl">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search for a market..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 text-sm font-medium outline-none transition focus:border-motor-green focus:bg-white focus:ring-2 focus:ring-motor-green/10"
              />
            </div>

            <Link
              href="/markets/all"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-motor-green px-6 py-3.5 font-bold text-white transition hover:opacity-90"
            >
              View All Markets
              <ArrowRight className="h-4 w-4" />
            </Link>

          </div>

        </div>
      </section>

      {/* Main */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">

        {/* Search Results */}
        {search.trim() ? (
          <div>

            <div className="mb-8">
              <p className="text-sm font-bold uppercase tracking-wider text-motor-green">
                Search Results
              </p>

              <h2 className="mt-1 text-3xl font-black tracking-tight text-slate-900">
                Markets matching &quot;{search}&quot;
              </h2>
            </div>

            {searchResults.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {searchResults.map((market: any) => (
                  <MarketCard
                    key={market.id}
                    market={market}
                    number={undefined}
                  />
                ))}
              </div>
            ) : (
              <EmptyMarkets />
            )}

          </div>
        ) : (

          /* Popular Markets grouped by State */
          <div>

            <div className="mb-12">
              <p className="text-sm font-bold uppercase tracking-wider text-motor-green">
                Explore
              </p>

              <div className="mt-1 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">

                <div>
                  <h2 className="text-3xl font-black tracking-tight text-slate-900">
                    Popular Markets
                  </h2>

                  <p className="mt-2 max-w-2xl text-slate-500">
                    Explore Nigeria&apos;s major automotive spare
                    parts markets by state.
                  </p>
                </div>

                <Link
                  href="/markets/all"
                  className="hidden items-center gap-2 font-bold text-motor-green hover:underline sm:inline-flex"
                >
                  View All Markets
                  <ArrowRight className="h-4 w-4" />
                </Link>

              </div>
            </div>

            {isLoading ? (
              <div className="flex min-h-[300px] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-motor-green" />
              </div>
            ) : stateSections.length > 0 ? (

              <div className="space-y-16">

                {stateSections.map((section) => (

                  <section key={section.key}>

                    {/* State heading */}
                    <div className="mb-6 flex items-center gap-4">

                      <div className="h-10 w-1 rounded-full bg-motor-green" />

                      <div>
                        <h3 className="text-2xl font-black text-slate-900">
                          {section.label}
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                          {section.markets.length} market
                          {section.markets.length === 1 ? "" : "s"}
                        </p>
                      </div>

                    </div>

                    {/* State markets */}
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

                      {section.markets.map(
                        (market: any, index: number) => (
                          <MarketCard
                            key={market.id}
                            market={market}
                            number={index + 1}
                          />
                        )
                      )}

                    </div>

                  </section>

                ))}

              </div>

            ) : (
              <EmptyMarkets />
            )}

            {/* Mobile View All */}
            <div className="mt-12 flex justify-center sm:hidden">
              <Link
                href="/markets/all"
                className="inline-flex items-center gap-2 rounded-xl bg-motor-green px-6 py-3 font-bold text-white"
              >
                View All Markets
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

          </div>
        )}

      </section>
    </main>
  );
}

function MarketCard({
  market,
  number,
}: {
  market: any;
  number?: number;
}) {
  return (
    <div className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-motor-green/30 hover:shadow-lg">

      <div className="bg-gradient-to-br from-slate-900 to-motor-navy p-6 text-white">

        <div className="flex items-center justify-between">

          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
            <MapPin className="h-5 w-5" />
          </div>

          {number !== undefined && (
            <span className="text-3xl font-black text-white/20">
              {String(number).padStart(2, "0")}
            </span>
          )}

        </div>

        <h4 className="mt-5 text-xl font-black leading-tight">
          {market.name || "Unnamed Market"}
        </h4>

        <div className="mt-3 flex items-start gap-2 text-sm text-white/75">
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
  );
}

function EmptyMarkets() {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">

      <MapPin className="mx-auto h-10 w-10 text-slate-300" />

      <h3 className="mt-4 text-xl font-bold text-slate-900">
        No markets found
      </h3>

      <p className="mt-2 text-sm text-slate-500">
        There are currently no markets matching your request.
      </p>

      <Link
        href="/markets/all"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-motor-green px-5 py-3 font-bold text-white"
      >
        Browse All Markets
        <ArrowRight className="h-4 w-4" />
      </Link>

    </div>
  );
}