"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import Link from "next/link";

import {
  Building2,
  Check,
  ChevronRight,
  Home,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  Store,
} from "lucide-react";

import { toast } from "sonner";

import {
  useCreateShop,
  useUpdateShopLocation,
  useVendorProfile,
} from "@/hooks/fetch/use-vendor-onboarding";

import {
  useLanes,
  useMarkets,
} from "@/hooks/fetch/use-taxonomy";


// ============================================================
// TYPES
// ============================================================

type PreferredContact =
  | "WHATSAPP"
  | "PHONE"
  | "EMAIL";

interface Market {
  id: string;
  name: string;
  state?: string;
  address?: string;
  status?: string;
}

interface Lane {
  id: string;
  marketId: string;
  name: string;
  description?: string;
  status?: string;
}

interface Shop {
  id?: string;
  marketId?: string;
  laneId?: string;
  businessName?: string;
  shopNumber?: string;
  bizRegNum?: string;
  bizPhone?: string;
  preferredContact?: PreferredContact;
  bizEmail?: string;
  market?: Market;
  lane?: Lane;
}


// ============================================================
// PAGE
// ============================================================

export default function VendorShop() {
  // ==========================================================
  // VENDOR PROFILE
  // ==========================================================

  const {
    data: profileData,
    isLoading: profileLoading,
  } = useVendorProfile();

  const shop: Shop | null =
    profileData?.shop ?? null;


  // ==========================================================
  // MUTATIONS
  // ==========================================================

  const createShop = useCreateShop();
  const updateShopLocation =
    useUpdateShopLocation();


  // ==========================================================
  // MARKETS
  // ==========================================================

  const {
    data: markets = [],
    isLoading: marketsLoading,
  } = useMarkets();


  // ==========================================================
  // FORM STATE
  // ==========================================================

  const [marketId, setMarketId] =
    useState<string>("");

  const [laneId, setLaneId] =
    useState<string>("");

  const [businessName, setBusinessName] =
    useState<string>("");

  const [shopNumber, setShopNumber] =
    useState<string>("");

  const [bizRegNum, setBizRegNum] =
    useState<string>("");

  const [bizPhone, setBizPhone] =
    useState<string>("");

  const [bizEmail, setBizEmail] =
    useState<string>("");

  const [preferredContact, setPreferredContact] =
    useState<PreferredContact>("WHATSAPP");


  // ==========================================================
  // INITIALISE FORM FROM VENDOR PROFILE
  // ==========================================================

  useEffect(() => {
    if (!shop) {
      return;
    }

    setMarketId(shop.marketId ?? "");
    setLaneId(shop.laneId ?? "");

    setBusinessName(
      shop.businessName ?? "",
    );

    setShopNumber(
      shop.shopNumber ?? "",
    );

    setBizRegNum(
      shop.bizRegNum ?? "",
    );

    setBizPhone(
      shop.bizPhone ?? "",
    );

    setBizEmail(
      shop.bizEmail ?? "",
    );

    setPreferredContact(
      shop.preferredContact ??
        "WHATSAPP",
    );
  }, [shop]);


  // ==========================================================
  // LANES
  // ==========================================================

  const {
    data: lanes = [],
    isLoading: lanesLoading,
  } = useLanes(
    marketId || null,
  );


  // ==========================================================
  // SELECTED MARKET
  // ==========================================================

  const selectedMarket = useMemo(
    () =>
      markets.find(
        (market: Market) =>
          market.id === marketId,
      ),
    [markets, marketId],
  );


  // ==========================================================
  // SELECTED LANE
  // ==========================================================

  const selectedLane = useMemo(
    () =>
      lanes.find(
        (lane: Lane) =>
          lane.id === laneId,
      ),
    [lanes, laneId],
  );


  // ==========================================================
  // MARKET CHANGE
  // ==========================================================

  const handleMarketChange = (
    value: string,
  ) => {
    setMarketId(value);

    // A lane belongs to a market.
    // Therefore changing the market must
    // clear the previously selected lane.
    setLaneId("");
  };


  // ==========================================================
  // SAVE
  // ==========================================================

  const handleSave = async () => {
    // --------------------------------------------------------
    // VALIDATION
    // --------------------------------------------------------

    if (!marketId) {
      toast.error(
        "Please select a market.",
      );
      return;
    }

    if (!laneId) {
      toast.error(
        "Please select a lane.",
      );
      return;
    }

    if (!businessName.trim()) {
      toast.error(
        "Business name is required.",
      );
      return;
    }

    if (!shopNumber.trim()) {
      toast.error(
        "Shop number is required.",
      );
      return;
    }

    if (!bizPhone.trim()) {
      toast.error(
        "Business phone is required.",
      );
      return;
    }

    try {
      // ======================================================
      // EXISTING SHOP
      // ======================================================

      if (shop?.id) {
        const locationChanged =
          shop.marketId !== marketId ||
          shop.laneId !== laneId;

        const businessChanged =
          (shop.businessName ?? "") !==
            businessName.trim() ||
          (shop.shopNumber ?? "") !==
            shopNumber.trim() ||
          (shop.bizRegNum ?? "") !==
            bizRegNum.trim() ||
          (shop.bizPhone ?? "") !==
            bizPhone.trim() ||
          (shop.bizEmail ?? "") !==
            bizEmail.trim() ||
          (shop.preferredContact ??
            "WHATSAPP") !==
            preferredContact;

        // ----------------------------------------------------
        // UPDATE LOCATION ONLY WHEN LOCATION CHANGED
        // ----------------------------------------------------

        if (locationChanged) {
          await updateShopLocation.mutateAsync({
            marketId,
            laneId,
          });
        }

        // ----------------------------------------------------
        // UPDATE BUSINESS DETAILS ONLY WHEN NEEDED
        // ----------------------------------------------------

        if (businessChanged) {
          await createShop.mutateAsync({
            marketId,
            laneId,
            businessName:
              businessName.trim(),

            shopNumber:
              shopNumber.trim(),

            bizRegNum:
              bizRegNum.trim() ||
              undefined,

            bizPhone:
              bizPhone.trim(),

            preferredContact,

            bizEmail:
              bizEmail.trim() ||
              undefined,
          });
        }

        // ----------------------------------------------------
        // NOTHING CHANGED
        // ----------------------------------------------------

        if (
          !locationChanged &&
          !businessChanged
        ) {
          toast.info(
            "No changes to save.",
          );
          return;
        }

        toast.success(
          "Shop information updated successfully.",
        );

        return;
      }


      // ======================================================
      // CREATE NEW SHOP
      // ======================================================

      await createShop.mutateAsync({
        marketId,
        laneId,
        businessName:
          businessName.trim(),

        shopNumber:
          shopNumber.trim(),

        bizRegNum:
          bizRegNum.trim() ||
          undefined,

        bizPhone:
          bizPhone.trim(),

        preferredContact,

        bizEmail:
          bizEmail.trim() ||
          undefined,
      });

      toast.success(
        "Shop information saved successfully.",
      );
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to save shop information.",
      );
    }
  };


  // ==========================================================
  // SAVING STATE
  // ==========================================================

  const saving =
    createShop.isPending ||
    updateShopLocation.isPending;


  // ==========================================================
  // LOADING
  // ==========================================================

  if (profileLoading) {
    return (
      <div className="min-h-[60vh] bg-[#f5f7fa]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

          <div className="h-6 w-40 animate-pulse rounded bg-slate-200" />

          <div className="mt-4 h-10 w-72 animate-pulse rounded-lg bg-slate-200" />

          <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="h-6 w-48 animate-pulse rounded bg-slate-200" />

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div className="h-14 animate-pulse rounded-xl bg-slate-100" />
              <div className="h-14 animate-pulse rounded-xl bg-slate-100" />
              <div className="h-14 animate-pulse rounded-xl bg-slate-100" />
              <div className="h-14 animate-pulse rounded-xl bg-slate-100" />
            </div>
          </div>
        </div>
      </div>
    );
  }


  // ==========================================================
  // PAGE
  // ==========================================================

  return (
    <div className="min-h-[calc(100vh-68px)] bg-[#f5f7fa] text-slate-900">

      <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-7xl">

          {/* ==================================================
              BREADCRUMB
          =================================================== */}

          <div className="mb-5 flex items-center gap-2 text-sm">

            <Link
              href="/"
              className="flex items-center gap-1.5 font-medium text-slate-500 transition hover:text-[#d2834b]"
            >
              <Home className="h-4 w-4" />
              Home
            </Link>

            <ChevronRight className="h-4 w-4 text-slate-300" />

            <span className="font-medium text-slate-700">
              Vendor
            </span>

            <ChevronRight className="h-4 w-4 text-slate-300" />

            <span className="font-semibold text-[#d2834b]">
              Market & Shop
            </span>
          </div>


          {/* ==================================================
              PAGE HEADER
          =================================================== */}

          <div className="mb-6">
            <div className="flex items-start gap-4">

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-50 ring-1 ring-orange-100">
                <Store className="h-6 w-6 text-[#d2834b]" />
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#d2834b]">
                  Vendor Workspace
                </p>

                <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                  Market & Shop Information
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                  Manage your physical shop location
                  and business information. Moving between
                  markets or lanes does not affect your
                  inventory.
                </p>
              </div>

            </div>
          </div>


          {/* ==================================================
              MAIN CONTENT FRAME
          =================================================== */}

          <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_12px_40px_rgba(15,23,42,0.06)]">

            {/* =================================================
                FRAME HEADER
            ================================================== */}

            <div className="border-b border-slate-200 bg-gradient-to-r from-white to-slate-50 px-6 py-5 lg:px-8">

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                <div>
                  <div className="flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-[#d2834b]" />

                    <h2 className="text-lg font-bold text-slate-900">
                      Shop Details
                    </h2>
                  </div>

                  <p className="mt-1 text-sm text-slate-500">
                    Keep your business and physical
                    location information up to date.
                  </p>
                </div>

                <div className="flex w-fit items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Shop Active
                </div>

              </div>

            </div>


            {/* =================================================
                FRAME BODY
            ================================================== */}

            <div className="p-6 lg:p-8">

              {/* =================================================
                  CURRENT LOCATION
              ================================================== */}

              <div className="mb-8 grid gap-4 md:grid-cols-2">

                <InfoCard
                  icon={
                    <Building2 className="h-5 w-5" />
                  }
                  label="Current Market"
                  value={
                    shop?.market?.name ||
                    "No market selected"
                  }
                />

                <InfoCard
                  icon={
                    <MapPin className="h-5 w-5" />
                  }
                  label="Current Lane"
                  value={
                    shop?.lane?.name ||
                    "No lane selected"
                  }
                />

              </div>


              {/* =================================================
                  FORM
              ================================================== */}

              <div className="space-y-8">

                {/* =================================================
                    SHOP LOCATION
                ================================================== */}

                <section>

                  <SectionHeader
                    title="Shop Location"
                    description="Select the market and lane where your physical shop is located."
                  />

                  <div className="grid gap-5 md:grid-cols-2">

                    {/* MARKET */}

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Market
                        <span className="ml-1 text-red-500">
                          *
                        </span>
                      </label>

                      <select
                        value={marketId}
                        onChange={(event) =>
                          handleMarketChange(
                            event.target.value,
                          )
                        }
                        disabled={
                          marketsLoading ||
                          saving
                        }
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-800 outline-none transition focus:border-[#d2834b] focus:ring-4 focus:ring-orange-100 disabled:cursor-not-allowed disabled:bg-slate-50"
                      >
                        <option value="">
                          Select Market
                        </option>

                        {markets.map(
                          (market: Market) => (
                            <option
                              key={market.id}
                              value={market.id}
                            >
                              {market.name}
                            </option>
                          ),
                        )}
                      </select>
                    </div>


                    {/* LANE */}

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Lane
                        <span className="ml-1 text-red-500">
                          *
                        </span>
                      </label>

                      <select
                        value={laneId}
                        onChange={(event) =>
                          setLaneId(
                            event.target.value,
                          )
                        }
                        disabled={
                          !marketId ||
                          lanesLoading ||
                          saving
                        }
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-800 outline-none transition focus:border-[#d2834b] focus:ring-4 focus:ring-orange-100 disabled:cursor-not-allowed disabled:bg-slate-50"
                      >
                        <option value="">
                          {!marketId
                            ? "Select Market First"
                            : lanesLoading
                              ? "Loading lanes..."
                              : "Select Lane"}
                        </option>

                        {lanes.map(
                          (lane: Lane) => (
                            <option
                              key={lane.id}
                              value={lane.id}
                            >
                              {lane.name}
                            </option>
                          ),
                        )}
                      </select>
                    </div>

                  </div>


                  {/* SELECTED LOCATION */}

                  {selectedMarket &&
                    selectedLane && (
                      <div className="mt-5 rounded-2xl border border-orange-100 bg-orange-50/70 p-5">

                        <div className="flex items-start gap-3">

                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white ring-1 ring-orange-100">
                            <MapPin className="h-4 w-4 text-[#d2834b]" />
                          </div>

                          <div className="min-w-0 flex-1">

                            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#b06a38]">
                              Selected Location
                            </p>

                            <p className="mt-1 truncate font-semibold text-slate-900">
                              {selectedMarket.name}
                            </p>

                            <p className="mt-0.5 text-sm text-slate-600">
                              {selectedLane.name}
                            </p>

                          </div>

                          <div className="hidden items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-100 sm:flex">
                            <Check className="h-3.5 w-3.5" />
                            Valid
                          </div>

                        </div>

                      </div>
                    )}

                </section>


                <div className="h-px bg-slate-100" />


                {/* =================================================
                    BUSINESS INFORMATION
                ================================================== */}

                <section>

                  <SectionHeader
                    title="Business Information"
                    description="Keep your vendor business details accurate and up to date."
                  />

                  <div className="grid gap-5 md:grid-cols-2">

                    <FormField
                      label="Business Name"
                      value={businessName}
                      onChange={setBusinessName}
                      required
                      disabled={saving}
                    />

                    <FormField
                      label="Shop Number"
                      value={shopNumber}
                      onChange={setShopNumber}
                      required
                      disabled={saving}
                    />

                    <FormField
                      label="Business Registration Number"
                      value={bizRegNum}
                      onChange={setBizRegNum}
                      disabled={saving}
                    />

                    <FormField
                      label="Business Phone"
                      value={bizPhone}
                      onChange={setBizPhone}
                      required
                      disabled={saving}
                      icon={
                        <Phone className="h-4 w-4" />
                      }
                    />

                    <FormField
                      label="Business Email"
                      value={bizEmail}
                      onChange={setBizEmail}
                      disabled={saving}
                      icon={
                        <Mail className="h-4 w-4" />
                      }
                    />

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Preferred Contact
                      </label>

                      <select
                        value={preferredContact}
                        onChange={(event) =>
                          setPreferredContact(
                            event.target.value as PreferredContact,
                          )
                        }
                        disabled={saving}
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-800 outline-none transition focus:border-[#d2834b] focus:ring-4 focus:ring-orange-100 disabled:cursor-not-allowed disabled:bg-slate-50"
                      >
                        <option value="WHATSAPP">
                          WhatsApp
                        </option>

                        <option value="PHONE">
                          Phone
                        </option>

                        <option value="EMAIL">
                          Email
                        </option>
                      </select>
                    </div>

                  </div>

                </section>

              </div>


              {/* =================================================
                  ACTION FOOTER
              ================================================== */}

              <div className="mt-8 flex flex-col-reverse gap-4 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">

                <div>
                  <p className="text-xs font-medium text-slate-400">
                    Your inventory is not affected by
                    market or lane changes.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#d2834b] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#b06a38] hover:shadow-md focus:outline-none focus:ring-4 focus:ring-orange-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}

                  {saving
                    ? "Saving Changes..."
                    : "Save Changes"}
                </button>

              </div>

            </div>
          </section>

        </div>
      </main>
    </div>
  );
}


// ============================================================
// SECTION HEADER
// ============================================================

function SectionHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="mb-5">
      <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-[#d2834b]">
        {title}
      </h3>

      <p className="mt-1.5 text-sm leading-5 text-slate-500">
        {description}
      </p>
    </div>
  );
}


// ============================================================
// INFO CARD
// ============================================================

function InfoCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5 transition hover:border-orange-200 hover:bg-white">
      <div className="flex items-center gap-4">

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#d2834b] ring-1 ring-orange-100">
          {icon}
        </div>

        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
            {label}
          </p>

          <p
            className="mt-1 truncate text-sm font-bold text-slate-900"
            title={value}
          >
            {value}
          </p>
        </div>

      </div>
    </div>
  );
}


// ============================================================
// FORM FIELD
// ============================================================

function FormField({
  label,
  value,
  onChange,
  required = false,
  disabled = false,
  icon,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}

        {required && (
          <span className="ml-1 text-red-500">
            *
          </span>
        )}
      </label>

      <div className="relative">

        {icon && (
          <div className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
            {icon}
          </div>
        )}

        <input
          type="text"
          value={value}
          onChange={(event) =>
            onChange(event.target.value)
          }
          disabled={disabled}
          className={`w-full rounded-xl border border-slate-200 bg-white py-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#d2834b] focus:ring-4 focus:ring-orange-100 disabled:cursor-not-allowed disabled:bg-slate-50 ${
            icon
              ? "pl-10 pr-4"
              : "px-4"
          }`}
        />

      </div>
    </div>
  );
}