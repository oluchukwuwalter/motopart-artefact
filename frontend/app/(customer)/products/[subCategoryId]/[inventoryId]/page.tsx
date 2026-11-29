"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  ShieldCheck,
  ShoppingCart,
} from "lucide-react";

import { usePublicInventoryDetails } from "@/hooks/fetch/use-public";
import { cartApiClient } from "@/lib/api/cart-client";

export default function ProductDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const subCategoryId = params?.subCategoryId as string;
  const inventoryId = params?.inventoryId as string;

  const [isOrdering, setIsOrdering] = useState(false);
  const [orderError, setOrderError] = useState("");

  const {
    data,
    isLoading,
    isError,
  } = usePublicInventoryDetails(inventoryId);

  const formatNaira = (amount: number) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0,
    }).format(amount);

  if (isLoading) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-12">
        <div className="mx-auto max-w-6xl animate-pulse">
          <div className="mb-8 h-5 w-48 rounded bg-slate-200" />

          <div className="grid items-start gap-8 lg:grid-cols-2">
            <div className="h-[450px] rounded-3xl bg-slate-200" />

            <div className="space-y-5">
              <div className="h-10 w-3/4 rounded bg-slate-200" />
              <div className="h-8 w-1/3 rounded bg-slate-200" />
              <div className="h-20 rounded bg-slate-200" />
              <div className="h-14 rounded bg-slate-200" />
              <div className="h-14 rounded bg-slate-200" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (isError || !data?.inventoryItem) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <Package className="mx-auto mb-4 h-12 w-12 text-slate-300" />

          <h1 className="text-2xl font-bold text-slate-900">
            Product Not Found
          </h1>

          <p className="mt-2 text-slate-500">
            This product may have been removed or is no longer available.
          </p>

          <Link
            href={`/products/${subCategoryId}`}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 font-bold text-white hover:bg-emerald-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Products
          </Link>
        </div>
      </main>
    );
  }

  const item = data.inventoryItem;
  const globalItem = data.globalItem;
  const shop = data.shop;
  const market = data.market;

  const productName = globalItem?.name || "Auto Part";
  const phone = shop?.bizPhone || "";
  const email = shop?.bizEmail || "";

  const whatsappNumber = phone.replace(/\D/g, "");

  const handleOrder = async () => {
    if (!item?.id) {
      setOrderError("This product is unavailable.");
      return;
    }

    if (Number(item.qtyAvailable) <= 0) {
      setOrderError("This product is currently out of stock.");
      return;
    }

    setIsOrdering(true);
    setOrderError("");

    try {
      await cartApiClient.addToCart({
        inventoryId: item.id,
        quantity: 1,
      });

      router.push("/cart");
    } catch (error: any) {
      if (error?.status === 401) {
        const returnTo = window.location.pathname;

        router.push(
          `/signin?returnTo=${encodeURIComponent(returnTo)}`
        );

        return;
      }

      setOrderError(
        error?.message ||
          "Unable to add this product to your cart. Please try again."
      );
    } finally {
      setIsOrdering(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 pb-20">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        {/* Breadcrumb */}
        <div className="mb-8 flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <Link href="/" className="hover:text-emerald-700">
            Home
          </Link>

          <span>/</span>

          <Link
            href={`/products/${subCategoryId}`}
            className="hover:text-emerald-700"
          >
            Products
          </Link>

          <span>/</span>

          <span className="font-medium text-slate-800">
            {productName}
          </span>
        </div>

        {/* Product */}
        <section className="grid items-start gap-8 lg:grid-cols-2">

          {/* Image */}
          <div className="self-start overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="relative aspect-square w-full">
              {item.image ? (
                <Image
                  src={item.image}
                  alt={productName}
                  fill
                  className="object-contain p-8"
                  unoptimized
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <Package className="h-24 w-24 text-slate-200" />
                </div>
              )}
            </div>
          </div>

          {/* Details */}
          <div className="flex flex-col">

            <div className="mb-3 flex flex-wrap gap-2">
              <span className="rounded-lg bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700">
                {item.vehicleMake}
              </span>

              {item.qtyAvailable > 0 && (
                <span className="flex items-center gap-1 rounded-lg bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  In Stock
                </span>
              )}
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              {productName}
            </h1>

            <p className="mt-3 text-3xl font-black text-orange-600">
              {formatNaira(Number(item.price))}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3">

              <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Vehicle Model
                </p>

                <p className="mt-1 font-bold text-slate-800">
                  {item.vehicleModel || "Not specified"}
                </p>
              </div>

              <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Part Number
                </p>

                <p className="mt-1 font-bold text-slate-800">
                  {item.partNumber || "Not specified"}
                </p>
              </div>

              <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Availability
                </p>

                <p className="mt-1 font-bold text-slate-800">
                  {item.qtyAvailable} available
                </p>
              </div>

              <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Vendor
                </p>

                <p className="mt-1 font-bold text-slate-800">
                  {shop?.businessName || "Vendor"}
                </p>
              </div>

            </div>

            {/* Description */}
            <div className="mt-6">
              <h2 className="text-lg font-bold text-slate-900">
                Product Description
              </h2>

              <p className="mt-2 leading-7 text-slate-600">
                {item.description ||
                  globalItem?.description ||
                  "No additional product description has been provided."}
              </p>
            </div>

            {/* Buyer protection */}
            <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
              <div className="flex gap-3">
                <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" />

                <div>
                  <h2 className="font-bold text-emerald-900">
                    Buyer Protection
                  </h2>

                  <p className="mt-1 text-sm leading-6 text-emerald-800">
                    Place your direct Order, Pay using our Easy Pay App and
                    enjoy Buyer Protection.
                  </p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 grid gap-3 sm:grid-cols-2">

              <button
                type="button"
                onClick={handleOrder}
                disabled={
                  isOrdering ||
                  Number(item.qtyAvailable) <= 0
                }
                className="flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-4 font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <ShoppingCart className="h-5 w-5" />

                {isOrdering
                  ? "Adding to Cart..."
                  : Number(item.qtyAvailable) <= 0
                    ? "Out of Stock"
                    : "Order"}
              </button>

              <Link
                href={`/shop/${shop?.id}`}
                className="flex items-center justify-center gap-2 rounded-xl border-2 border-slate-200 bg-white px-5 py-4 font-bold text-slate-800 transition hover:border-emerald-600 hover:text-emerald-700"
              >
                Contact Vendor
              </Link>

            </div>

            {/* Order Error */}
            {orderError && (
              <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {orderError}
              </div>
            )}

            {/* Vendor quick contact */}
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-start justify-between gap-4">

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Sold by
                  </p>

                  <h2 className="mt-1 text-lg font-bold text-slate-900">
                    {shop?.businessName || "Vendor"}
                  </h2>

                  {market?.name && (
                    <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
                      <MapPin className="h-4 w-4" />
                      {market.name}
                    </p>
                  )}
                </div>

                <Link
                  href={`/shop/${shop?.id}`}
                  className="text-sm font-bold text-emerald-700 hover:text-orange-600"
                >
                  View Vendor
                </Link>

              </div>

              <div className="mt-4 flex flex-wrap gap-2">

                {phone && (
                  <a
                    href={`tel:${phone}`}
                    className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
                  >
                    <Phone className="h-4 w-4" />
                    Phone
                  </a>
                )}

                {whatsappNumber && (
                  <a
                    href={`https://wa.me/${whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2 text-sm font-semibold text-green-700 hover:bg-green-100"
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp
                  </a>
                )}

                {email && (
                  <a
                    href={`mailto:${email}`}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100"
                  >
                    <Mail className="h-4 w-4" />
                    Email
                  </a>
                )}

              </div>
            </div>

          </div>
        </section>
      </div>
    </main>
  );
}