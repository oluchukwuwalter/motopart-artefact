"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Package,
  ShieldCheck,
} from "lucide-react";

import { usePublicSubCategoryProducts } from "@/hooks/fetch/use-public";

function formatNaira(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function PopularProducts() {
  const {
    data,
    isLoading,
    isError,
  } = usePublicSubCategoryProducts("all");

  const inventory = data?.inventory || [];

  // Only display products that currently have stock.
  const featuredItems = inventory
    .filter((item: any) => Number(item.qtyAvailable || 0) > 0)
    .slice(0, 6);

  return (
    <section className="bg-white py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* SECTION HEADER */}
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="mb-1 text-sm font-bold uppercase tracking-wider text-orange-600">
              Shop with confidence
            </p>

            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Popular Products
            </h2>

            <p className="mt-2 text-slate-600">
              Quality auto parts from trusted vendors with applicable buyer
              protection.
            </p>
          </div>

          <Link
            href="/products/all"
            className="hidden shrink-0 items-center gap-1 text-sm font-bold text-orange-600 transition hover:text-orange-700 sm:flex"
          >
            View All Products
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* LOADING */}
        {isLoading && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="aspect-square animate-pulse bg-slate-200" />

                <div className="space-y-3 p-4">
                  <div className="h-4 animate-pulse rounded bg-slate-200" />
                  <div className="h-3 w-2/3 animate-pulse rounded bg-slate-200" />
                  <div className="h-5 w-1/2 animate-pulse rounded bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ERROR */}
        {!isLoading && isError && (
          <div className="rounded-2xl border border-red-100 bg-red-50 px-6 py-10 text-center">
            <AlertCircle className="mx-auto mb-3 h-10 w-10 text-red-400" />

            <h3 className="text-lg font-bold text-slate-800">
              Products could not be loaded
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Please try again later or browse all products.
            </p>

            <Link
              href="/products/all"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-3 text-sm font-bold text-white"
            >
              Browse All Products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {/* EMPTY */}
        {!isLoading && !isError && featuredItems.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-12 text-center">
            <Package className="mx-auto mb-3 h-12 w-12 text-slate-300" />

            <h3 className="text-lg font-bold text-slate-800">
              No products available yet
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Check back later for products from our verified vendors.
            </p>

            <Link
              href="/products/all"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-5 py-3 text-sm font-bold text-white"
            >
              View All Products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {/* REAL PRODUCTS */}
        {!isLoading && !isError && featuredItems.length > 0 && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {featuredItems.map((item: any) => {
              const productName =
                item.globalItem?.name || "Quality Auto Part";

              const image =
                item.image ||
                item.globalItem?.image ||
                "/placeholder-product.jpg";

              const quantity = Number(item.qtyAvailable || 0);

              const isLowStock = quantity < 5;

              return (
                <Link
                  href={`/products/all/${item.id}`}
                  key={item.id}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-orange-300 hover:shadow-lg"
                >
                  {/* PRODUCT IMAGE */}
                  <div className="relative aspect-square overflow-hidden bg-slate-100">
                    {image ? (
                      <img
                        src={image}
                        alt={productName}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <Package className="h-10 w-10 text-slate-300" />
                      </div>
                    )}

                    {/* VEHICLE MAKE */}
                    {item.vehicleMake && (
                      <span className="absolute left-2 top-2 rounded-md bg-white/95 px-2 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-800 shadow-sm">
                        {item.vehicleMake}
                      </span>
                    )}

                    {/* STOCK */}
                    <span
                      className={`absolute right-2 top-2 flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-bold shadow-sm ${
                        isLowStock
                          ? "bg-amber-50 text-amber-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {isLowStock && (
                        <AlertCircle className="h-3 w-3" />
                      )}

                      Qty: {quantity}
                    </span>
                  </div>

                  {/* PRODUCT DETAILS */}
                  <div className="p-4">
                    <h3 className="line-clamp-2 min-h-11 font-bold text-slate-900 transition group-hover:text-emerald-700">
                      {productName}
                    </h3>

                    {item.vehicleModel && (
                      <p className="mt-1 line-clamp-1 text-xs text-slate-500">
                        {item.vehicleModel}
                      </p>
                    )}

                    {item.partNumber && (
                      <p className="mt-1 line-clamp-1 text-[10px] text-slate-400">
                        Part No: {item.partNumber}
                      </p>
                    )}

                    {/* PRICE */}
                    <div className="mt-3">
                      <span className="font-extrabold text-orange-600">
                        {formatNaira(Number(item.price || 0))}
                      </span>
                    </div>

                    {/* BUYER PROTECTION */}
                    <div className="mt-3 flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Buyer protection
                    </div>

                    {/* VIEW DETAILS */}
                    <div className="mt-3 flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-btnbg">
                      View Details
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* MOBILE VIEW ALL */}
        {!isLoading && !isError && featuredItems.length > 0 && (
          <div className="mt-8 text-center sm:hidden">
            <Link
              href="/products/all"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 shadow-sm"
            >
              View All Products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}