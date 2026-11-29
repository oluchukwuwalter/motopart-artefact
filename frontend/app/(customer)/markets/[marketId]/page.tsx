"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  usePublicLanes,
  usePublicMarkets,
  usePublicShopsByLane,
} from "@/hooks/fetch/use-public";

interface Market {
  id: string;
  name: string;
  state?: string;
  address?: string;
  description?: string;
}

interface Lane {
  id: string;
  name: string;
}

interface Shop {
  id: string;
  businessName?: string;
  shopNumber?: string;
  description?: string;
}

export default async function MarketDetailsPage({
  params,
}: {
  params: Promise<{ marketId: string }>;
}) {
  const { marketId } = await params;

  return <MarketDetailsContent marketId={marketId} />;
}

function MarketDetailsContent({ marketId }: { marketId: string }) {
  const {
    data: marketsData,
    isLoading: marketsLoading,
    isError: marketsError,
  } = usePublicMarkets();

  const {
    data: lanesData,
    isLoading: lanesLoading,
    isError: lanesError,
  } = usePublicLanes(marketId);

  const markets = useMemo(
    () =>
      marketsData?.pages?.flatMap(
        (page: { data?: Market[] }) => page.data ?? []
      ) ?? [],
    [marketsData]
  );

  const lanes = useMemo(
    () =>
      lanesData?.pages?.flatMap(
        (page: { data?: Lane[] }) => page.data ?? []
      ) ?? [],
    [lanesData]
  );

  const market = markets.find((item) => item.id === marketId);

  if (marketsLoading || lanesLoading) {
    return (
      <main className="min-h-screen bg-white">
        <div className="mx-auto max-w-7xl px-4 py-20 text-center">
          <p className="text-sm text-gray-500">Loading market...</p>
        </div>
      </main>
    );
  }

  if (marketsError || lanesError || !market) {
    return (
      <main className="min-h-screen bg-white">
        <div className="mx-auto max-w-7xl px-4 py-20 text-center">
          <h1 className="text-2xl font-extrabold text-gray-900">
            Market Not Found
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            We could not find this market.
          </p>

          <Link
            href="/markets"
            className="mt-6 inline-flex rounded-lg bg-motor-green px-5 py-3 text-sm font-bold text-white"
          >
            Back to Markets
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white">
      <section className="bg-motor-green text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <Link
            href="/markets"
            className="mb-6 inline-flex text-sm font-semibold text-white/80 hover:text-white"
          >
            ← Back to Markets
          </Link>

          <p className="text-sm font-bold uppercase tracking-wider text-white/80">
            Motorpart Market
          </p>

          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
            {market.name}
          </h1>

          {market.state && (
            <p className="mt-3 text-base text-white/90">
              {market.state}
              {market.address ? ` · ${market.address}` : ""}
            </p>
          )}

          {market.description && (
            <p className="mt-5 max-w-3xl text-sm leading-6 text-white/90">
              {market.description}
            </p>
          )}

          <a
            href="#vendors"
            className="mt-7 inline-flex rounded-lg bg-white px-5 py-3 text-sm font-bold text-motor-green"
          >
            View Vendors in this Market
          </a>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-7">
          <h2 className="text-2xl font-extrabold text-gray-900">
            Lanes in {market.name}
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Explore the active lanes and vendors operating in this market.
          </p>
        </div>

        {lanes.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-8 text-center">
            <p className="text-sm text-gray-500">
              No active lanes are currently available for this market.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {lanes.map((lane) => (
              <LaneCard key={lane.id} lane={lane} />
            ))}
          </div>
        )}
      </section>

      <section id="vendors" className="border-t bg-gray-50">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-7">
            <h2 className="text-2xl font-extrabold text-gray-900">
              Vendors in {market.name}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Browse vendors by lane and visit their public stores.
            </p>
          </div>

          <div className="space-y-10">
            {lanes.map((lane) => (
              <MarketLaneVendors key={lane.id} lane={lane} />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

function LaneCard({ lane }: { lane: Lane }) {
  return (
    <a
      href={`#lane-${lane.id}`}
      className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-motor-green/10 text-xl">
        🏪
      </div>

      <h3 className="mt-4 text-lg font-extrabold text-gray-900">
        {lane.name}
      </h3>

      <p className="mt-2 text-sm font-semibold text-motor-green">
        View vendors →
      </p>
    </a>
  );
}

function MarketLaneVendors({ lane }: { lane: Lane }) {
  const { data, isLoading, isError } = usePublicShopsByLane(lane.id);

  const shops = useMemo(
    () =>
      data?.pages?.flatMap(
        (page: { data?: Shop[] }) => page.data ?? []
      ) ?? [],
    [data]
  );

  return (
    <div id={`lane-${lane.id}`} className="scroll-mt-24">
      <div className="mb-4">
        <h3 className="text-xl font-extrabold text-gray-900">
          {lane.name}
        </h3>

        <p className="text-sm text-gray-500">
          Vendors in this lane
        </p>
      </div>

      {isLoading && (
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <p className="text-sm text-gray-500">
            Loading vendors...
          </p>
        </div>
      )}

      {isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <p className="text-sm text-red-700">
            Unable to load vendors in this lane.
          </p>
        </div>
      )}

      {!isLoading && !isError && shops.length === 0 && (
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <p className="text-sm text-gray-500">
            No vendors are currently listed in this lane.
          </p>
        </div>
      )}

      {!isLoading && !isError && shops.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shops.map((shop) => (
            <article
              key={shop.id}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-xl">
                🏬
              </div>

              <h4 className="mt-4 text-lg font-extrabold text-gray-900">
                {shop.businessName || "Vendor Store"}
              </h4>

              {shop.shopNumber && (
                <p className="mt-1 text-xs text-gray-500">
                  Shop {shop.shopNumber}
                </p>
              )}

              {shop.description && (
                <p className="mt-3 line-clamp-2 text-sm text-gray-600">
                  {shop.description}
                </p>
              )}

              <Link
                href={`/shop/${shop.id}`}
                className="mt-5 inline-flex w-full items-center justify-center rounded-lg border border-motor-green px-4 py-3 text-sm font-bold text-motor-green transition hover:bg-motor-green hover:text-white"
              >
                View Vendor
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}