"use client";

import { useEffect, useRef, useState } from "react";
import {
  Package,
  Tag,
  Box,
  AlertCircle,
  X,
  MessageCircle,
  PhoneCall,
  MapPin,
  Store,
  ArrowRight,
  Lock,
  Mail,
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/context/auth-context";
import { ItemDetailsModalProps } from "@/lib/types/type";

export function ItemDetailsModal({
  isOpen,
  isLoading,
  onClose,
  item,
  globalItem,
  shop,
  market,
  relatedItems,
  onSelectItem,
  formatNaira,
  onContact,
}: ItemDetailsModalProps) {
  const { user } = useAuth();
  const isAuthenticated = !!user;

  const [showAuthDialog, setShowAuthDialog] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  }, [item?.id, isOpen]);

  if (!isOpen) return null;
  if (!isLoading && !item) return null;

  const isLowStock = item?.qtyAvailable < 5;
  const globalName = globalItem?.name || "Unknown Item";
  const preferredContact = shop?.preferredContact || "PHONE";

  let ContactIcon = PhoneCall;
  let authLabel = "Call Vendor";
  let hintText = "Vendor prefers phone calls";
  let unauthHint = "Call vendor directly";
  let buttonColor = "bg-slate-900 hover:bg-slate-800";
  let maskedText = "+234 ••• ••••";

  if (preferredContact === "WHATSAPP") {
    ContactIcon = MessageCircle;
    authLabel = "Chat on WhatsApp";
    hintText = "Vendor prefers WhatsApp messages";
    unauthHint = "Chat vendor on WhatsApp";
    buttonColor = "bg-green-600 hover:bg-green-700";
  } else if (preferredContact === "EMAIL") {
    ContactIcon = Mail;
    authLabel = "Email Vendor";
    hintText = "Vendor prefers email correspondence";
    unauthHint = "Email vendor directly";
    buttonColor = "bg-slate-900 hover:bg-slate-800";
    maskedText = "••••@••••.com";
  }

  const handleContactClick = () => {
    if (isAuthenticated) {
      onContact(preferredContact);

      const phone = shop?.bizPhone || shop?.phone || "";
      const email = shop?.bizEmail || shop?.email || "";
      const method = preferredContact?.toUpperCase();

      if (method === "WHATSAPP") {
        let cleanPhone = phone.replace(/\D/g, "");

        if (cleanPhone.startsWith("0")) {
          cleanPhone = "234" + cleanPhone.substring(1);
        } else if (
          !cleanPhone.startsWith("234") &&
          cleanPhone.length === 10
        ) {
          cleanPhone = "234" + cleanPhone;
        }

        const message = encodeURIComponent(
          `Hi, I'm interested in the ${globalName} listed on your shop.`
        );

        window.open(
          `https://wa.me/${cleanPhone}?text=${message}`,
          "_blank",
          "noopener,noreferrer"
        );
      } else if (method === "EMAIL") {
        if (!email) {
          alert("This vendor has not provided an email address.");
          return;
        }

        const subject = encodeURIComponent(`Inquiry about ${globalName}`);

        window.open(
          `mailto:${email}?subject=${subject}`,
          "_blank"
        );
      } else {
        window.location.href = `tel:${phone}`;
      }
    } else {
      setShowAuthDialog(true);
    }
  };

  return (
    <>
      {/* Authentication Dialog */}
      {showAuthDialog && (
        <div className="fixed inset-0 z-[200] bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl relative animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowAuthDialog(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
              aria-label="Close authentication dialog"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-16 h-16 bg-amber-50 text-amber-500 rounded-full flex items-center justify-center mb-6 mx-auto">
              <Lock className="w-8 h-8" />
            </div>

            <h2 className="text-2xl font-bold text-center text-slate-900 mb-2">
              Login Required
            </h2>

            <p className="text-center text-sm text-slate-500 mb-8 leading-relaxed">
              To protect our vendors from spam, please sign in or create a
              free account to view direct contact details.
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

      {/* Main Modal */}
      <div className="fixed inset-0 z-[100] w-full flex items-end md:items-center justify-center bg-slate-900/60 backdrop-blur-sm transition-opacity">
        <div
          className="absolute inset-0"
          onClick={onClose}
        />

        <div className="relative w-full max-w-5xl bg-white shadow-2xl flex flex-col min-h-[75vh] max-h-[90vh] md:max-h-[85vh] animate-in slide-in-from-bottom-10 md:zoom-in-95 duration-300">
          <div
            ref={scrollContainerRef}
            className="overflow-y-auto flex-1 p-6 md:p-8 custom-scrollbar"
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-10 p-2 bg-slate-100 rounded-full hover:bg-slate-200 transition-colors"
              aria-label="Close product details"
            >
              <X className="w-5 h-5 text-slate-600" />
            </button>

            {isLoading ? (
              /* Loading State */
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
                <div className="aspect-square w-full bg-slate-200 animate-pulse rounded-2xl" />

                <div className="flex flex-col">
                  <div className="h-10 bg-slate-200 animate-pulse rounded-lg w-3/4 mb-4" />

                  <div className="h-12 bg-slate-200 animate-pulse rounded-lg w-1/3 mb-8" />

                  <div className="h-28 bg-slate-200 animate-pulse rounded-xl mb-8" />

                  <div className="mt-auto h-40 bg-slate-200 animate-pulse rounded-2xl" />
                </div>
              </div>
            ) : (
              <>
                {/* Product Main Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
                  {/* Product Image */}
                  <div className="space-y-4">
                    <div className="aspect-square w-full bg-slate-100 rounded-2xl overflow-hidden relative border border-slate-200">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={globalName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-300">
                          <Package className="w-24 h-24 opacity-40" />
                        </div>
                      )}

                      <div className="absolute top-4 left-4 bg-white/95 backdrop-blur text-slate-800 text-xs font-black uppercase tracking-widest px-3 py-1.5 rounded-lg shadow-sm">
                        {item.vehicleMake}
                      </div>
                    </div>
                  </div>

                  {/* Product Information */}
                  <div className="flex flex-col">
                    <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 leading-tight mb-2">
                      {globalName}
                    </h2>

                    {/* Price and Stock */}
                    <div className="flex items-end gap-4 mb-6">
                      <p className="text-4xl font-black text-btnbg tracking-tight">
                        {formatNaira(Number(item.price))}
                      </p>

                      <div
                        className={`flex items-center gap-1.5 border px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider mb-1 ${
                          isLowStock
                            ? "bg-amber-50 text-btnbg border-amber-200"
                            : "bg-emerald-50 text-emerald-700 border-emerald-100"
                        }`}
                      >
                        {isLowStock && (
                          <AlertCircle className="w-4 h-4" />
                        )}

                        Stock: {item.qtyAvailable}
                      </div>
                    </div>

                    {/* Compatibility and Description */}
                    <div className="space-y-4 mb-8">
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                        <div className="flex items-center gap-3 text-sm text-slate-700 mb-2">
                          <Tag className="w-4 h-4 text-slate-400" />

                          <span className="font-semibold">
                            Compatible with:
                          </span>

                          {item.vehicleModel}
                        </div>

                        <div className="flex items-start gap-3 text-sm text-slate-700">
                          <Box className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />

                          <span className="leading-relaxed">
                            {item.description}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Sold By */}
                    <div className="mt-auto border border-slate-200 rounded-2xl p-5 bg-white shadow-sm flex flex-col">
                      <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3">
                        Sold By
                      </h4>

                      {/* Vendor */}
                      <div className="mb-4">
                        <Link
                          href={`/shop/${shop?.id}`}
                          className="font-bold text-slate-900 text-lg flex items-center gap-2 hover:text-btnbg transition-colors w-max"
                        >
                          <Store className="w-5 h-5 text-btnbg" />
                          {shop?.businessName}
                        </Link>

                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mt-2">
                          <p className="text-sm text-slate-500 flex items-center gap-1">
                            <MapPin className="w-4 h-4 text-slate-400" />
                            {market?.name}, {market?.state}
                          </p>

                          <div className="hidden sm:block w-1 h-1 rounded-full bg-slate-300" />

                          <p className="text-xs text-slate-600 bg-slate-100 px-2 py-1 rounded-md w-max font-medium">
                            Shop {shop?.shopNumber}
                          </p>
                        </div>
                      </div>

                      {/* Vendor Email */}
                      {isAuthenticated ? (
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Mail className="w-4 h-4 text-slate-400 shrink-0" />

                          <span>
                            {shop?.bizEmail || "No Email"}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-sm text-amber-600">
                          <Lock className="w-4 h-4 text-amber-500 shrink-0" />

                          <span className="font-mono font-semibold tracking-widest text-slate-400">
                            ••• ••••com
                          </span>
                        </div>
                      )}

                      {/* Full Product Details */}
{item?.globalItem?.subCategoryId && item?.id && (
  <Link
    href={`/products/${item.globalItem.subCategoryId}/${item.id}`}
    className="mt-4 w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 px-4 rounded-xl transition-colors shadow-sm"
  >
    View Details and Order this Product 
    <ArrowRight className="w-5 h-5" />
  </Link>
)}
                    </div>

                    {/* Desktop Contact */}
                    <div className="hidden md:flex flex-col mt-4 pt-4 border-t border-slate-100">
                      <button
                        onClick={handleContactClick}
                        className={`w-full flex items-center justify-center gap-2 text-white font-bold py-3.5 px-4 rounded-xl transition-colors shadow-sm ${
                          isAuthenticated
                            ? buttonColor
                            : "bg-slate-800 hover:bg-slate-900"
                        }`}
                      >
                        {isAuthenticated ? (
                          <>
                            <ContactIcon className="w-5 h-5" />
                            {authLabel}
                          </>
                        ) : (
                          <>
                            <Lock className="w-4 h-4 text-amber-400 shrink-0" />

                            <span className="font-mono tracking-widest text-sm">
                              {maskedText}
                            </span>

                            <span className="ml-1 text-[10px] bg-white/20 px-2 py-0.5 rounded">
                              UNLOCK
                            </span>
                          </>
                        )}
                      </button>

                      <p className="text-center mt-2.5 text-[11px] uppercase tracking-wider font-bold text-slate-400">
                        {isAuthenticated ? hintText : unauthHint}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Related Products */}
                {relatedItems.length > 0 && (
                  <div className="mt-12 pt-8 border-t border-slate-200">
                    <h3 className="text-xl font-bold text-slate-900 mb-6">
                      More from this category
                    </h3>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 md:gap-4">
                      {relatedItems.map((rel) => {
                        const isRelLowStock =
                          rel.qtyAvailable < 5;

                        return (
                          <div
                            key={rel.id}
                            onClick={() => onSelectItem(rel.id)}
                            className="group cursor-pointer bg-white rounded-xl overflow-hidden border border-slate-200 hover:border-brand/30 hover:shadow-lg transition-all duration-300 flex flex-col h-full"
                          >
                            {/* Related Product Image */}
                            <div className="h-32 w-full bg-slate-100 relative overflow-hidden border-b border-slate-100">
                              {rel.image ? (
                                <img
                                  src={rel.image}
                                  alt={
                                    rel.globalItem?.name ||
                                    "Item"
                                  }
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-300 bg-slate-50">
                                  <Package className="w-8 h-8 opacity-40" />
                                </div>
                              )}

                              <div className="absolute top-2 left-2 bg-white/95 backdrop-blur text-slate-800 text-[9px] font-extrabold uppercase tracking-widest px-2 py-1 rounded shadow-sm">
                                {rel.vehicleMake}
                              </div>
                            </div>

                            {/* Related Product Information */}
                            <div className="p-3 flex flex-col flex-1 relative">
                              <div className="mb-2 flex justify-between items-start gap-2">
                                <div className="flex-1">
                                  <h4 className="text-sm font-bold text-slate-800 line-clamp-2 leading-snug mb-1 group-hover:text-brand transition-colors">
                                    {rel.globalItem?.name ||
                                      "Unnamed Item"}
                                  </h4>

                                  <p className="text-sm font-black text-brand tracking-tight">
                                    {formatNaira(
                                      Number(rel.price)
                                    )}
                                  </p>
                                </div>

                                <div
                                  className={`shrink-0 flex items-center gap-0.5 border px-1.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                                    isRelLowStock
                                      ? "bg-amber-50 text-amber-700 border-amber-200"
                                      : "bg-emerald-50 text-emerald-700 border-emerald-100"
                                  }`}
                                >
                                  Qty: {rel.qtyAvailable}
                                </div>
                              </div>

                              <div className="space-y-1.5 flex-1 bg-slate-50 rounded-lg p-2.5 border border-slate-100">
                                <div className="flex items-center gap-1.5 text-[15px] text-slate-600">
                                  <Tag className="w-3 h-3 text-slate-400 shrink-0" />

                                  <span className="line-clamp-1">
                                    <span className="font-semibold text-slate-700">
                                      Fits:
                                    </span>{" "}
                                    {rel.vehicleModel}
                                  </span>
                                </div>
                              </div>

                              <div className="mt-3 flex items-center text-btnbg text-[11px] font-bold opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
                                View Details
                                <ArrowRight className="w-3 h-3 ml-1" />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Mobile Contact Bar */}
          {!isLoading && item && (
            <div className="md:hidden border-t border-slate-200 bg-white p-4 pb-safe flex flex-col gap-2 shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
              <button
                onClick={handleContactClick}
                className={`w-full flex items-center justify-center gap-2 text-white font-bold py-4 px-4 rounded-xl shadow-sm transition-colors ${
                  isAuthenticated
                    ? buttonColor
                    : "bg-slate-800 active:bg-slate-900"
                }`}
              >
                {isAuthenticated ? (
                  <>
                    <ContactIcon className="w-5 h-5" />
                    {authLabel}
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4 text-amber-400 shrink-0" />

                    <span className="font-mono tracking-widest text-sm">
                      {maskedText}
                    </span>

                    <span className="ml-1 text-[10px] bg-white/20 px-2 py-0.5 rounded">
                      UNLOCK
                    </span>
                  </>
                )}
              </button>

              <p className="text-center text-[10px] uppercase tracking-widest text-slate-400 font-bold mt-1">
                {isAuthenticated ? hintText : unauthHint}
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}