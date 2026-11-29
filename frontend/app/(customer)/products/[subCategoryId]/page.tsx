"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Package, SearchX, AlertCircle, ArrowRight } from "lucide-react";
import Link from "next/link";

import { usePublicSubCategoryProducts } from "@/hooks/fetch/use-public";

export default function SubCategoryProductsPage() {
  const params = useParams();
  const targetId = params?.subCategoryId as string;
  const router = useRouter();

  const {
    data: pageData,
    isLoading: isPageLoading,
    isError,
  } = usePublicSubCategoryProducts(targetId);

  useEffect(() => {
    if (targetId && targetId !== "all" && isError) {
      router.replace("/products/all");
    }
  }, [isError, targetId, router]);

  if (isPageLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-btnbg" />
          <p className="text-sm font-semibold text-slate-500">
            Loading products...
          </p>
        </div>
      </div>
    );
  }

  if (isError || !pageData?.subCategory) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-50 text-slate-800">
        <SearchX className="mb-4 h-14 w-14 text-red-400" />

        <h1 className="text-3xl font-bold text-red-500 mb-4">
          Products Not Found
        </h1>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 max-w-lg text-center">
          <p className="mb-2 text-sm text-slate-600">
            We could not find products for the selected category.
          </p>

          <p className="text-xs text-slate-400">
            Category ID:
            <strong className="ml-1 bg-red-100 text-red-700 px-2 py-1 rounded-md">
              {targetId || "UNDEFINED"}
            </strong>
          </p>

          <Link
            href="/products/all"
            className="mt-6 inline-flex items-center gap-2 bg-slate-800 text-white px-4 py-2 rounded-lg font-bold"
          >
            View All Products
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  const activeSubCategory = pageData?.subCategory;
  const parentCategory = pageData?.category;
  const displayItems = pageData?.inventory || [];

  const formatNaira = (amount: number) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-24">
      {/* HEADER */}
      <section className="bg-white border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-5 py-8">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                <span>{parentCategory?.name || "Products"}</span>

                <ArrowRight className="h-3 w-3" />

                <span className="text-btnbg">
                  {activeSubCategory?.name || "All Products"}
                </span>
              </div>

              <h1 className="mt-3 text-3xl md:text-4xl font-extrabold text-slate-900">
                {activeSubCategory?.name || "All Products"}
              </h1>

              {activeSubCategory?.description && (
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">
                  {activeSubCategory.description}
                </p>
              )}
            </div>

            <Link
              href="/products/all"
              className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:border-btnbg hover:text-btnbg md:self-auto"
            >
              All Products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* PRODUCTS */}
      <section className="mx-auto max-w-7xl px-5 py-10">
        {displayItems.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
            <Package className="mx-auto mb-4 h-14 w-14 text-slate-300" />

            <h2 className="text-xl font-bold text-slate-800">
              No Products Available
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              There are currently no products available in this category.
            </p>

            <Link
              href="/products/all"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-btnbg px-5 py-3 text-sm font-bold text-white transition hover:opacity-90"
            >
              Browse All Products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Available Products
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {displayItems.length} product
                  {displayItems.length === 1 ? "" : "s"} found
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {displayItems.map((item: any) => {
                const globalItem = item.globalItem;

                const productName =
                  globalItem?.name || "Quality Auto Part";

                const image =
                  item.image ||
                  globalItem?.image ||
                  "/placeholder-product.jpg";

                return (
                  <Link
                    key={item.id}
                    href={`/products/${targetId}/${item.id}`}
                    className="group border rounded-2xl text-[15px] p-5 border-slate-200 hover:border-btnbg transition-all flex flex-col bg-white shadow-lg cursor-pointer h-full"
                  >
                    {/* PRODUCT IMAGE */}
                    <div className="relative aspect-square overflow-hidden rounded-xl bg-slate-50">
                      <img
                        src={image}
                        alt={productName}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />

                      {item.vehicleMake && (
                        <span className="absolute left-3 top-3 rounded-md bg-white px-2.5 py-1.5 text-[10px] font-extrabold uppercase tracking-wide text-slate-800 shadow">
                          {item.vehicleMake}
                        </span>
                      )}

                      {typeof item.qtyAvailable === "number" && (
                        <span
                          className={`absolute right-3 top-3 rounded-md px-2.5 py-1.5 text-[10px] font-bold shadow ${
                            item.qtyAvailable > 0
                              ? "bg-green-50 text-green-700"
                              : "bg-red-50 text-red-600"
                          }`}
                        >
                          {item.qtyAvailable > 0
                            ? "Available"
                            : "Out of Stock"}
                        </span>
                      )}
                    </div>

                    {/* PRODUCT INFORMATION */}
                    <div className="flex flex-1 flex-col">
                      <h3 className="mt-4 line-clamp-2 text-base font-extrabold text-slate-900">
                        {productName}
                      </h3>

                      {item.vehicleModel && (
                        <p className="mt-1 line-clamp-1 text-xs text-slate-500">
                          {item.vehicleModel}
                        </p>
                      )}

                      {item.partNumber && (
                        <p className="mt-2 text-[11px] text-slate-400">
                          Part No:{" "}
                          <span className="font-semibold text-slate-500">
                            {item.partNumber}
                          </span>
                        </p>
                      )}

                      {item.description && (
                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-500">
                          {item.description}
                        </p>
                      )}

                      {/* PRICE */}
                      <div className="mt-4 flex items-center justify-between">
                        <strong className="text-lg font-extrabold text-btnbg">
                          {formatNaira(Number(item.price || 0))}
                        </strong>

                        <span className="rounded-lg bg-green-50 px-2 py-1 text-[10px] font-bold text-green-700">
                          Buyer Protection
                        </span>
                      </div>

                      {/* VIEW DETAILS */}
                      <div className="mt-auto pt-4 flex items-center text-xs font-bold uppercase tracking-widest text-btnbg opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
                        View Details
                        <ArrowRight className="ml-1 h-4 w-4" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* INFORMATION NOTICE */}
      <section className="mx-auto max-w-7xl px-5">
        <div className="flex items-start gap-3 rounded-2xl border border-orange-100 bg-orange-50 p-5">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-orange-500" />

          <div>
            <h3 className="text-sm font-bold text-slate-800">
              Shop with confidence
            </h3>

            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Browse products from vendors on Motorpart. Select{" "}
              <strong>View Details</strong> to see complete product
              information, vendor details, contact options and ordering
              information.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}