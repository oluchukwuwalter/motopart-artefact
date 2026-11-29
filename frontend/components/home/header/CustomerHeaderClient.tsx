"use client";

import {
  useState,
  useEffect,
  Suspense,
} from "react";

import {
  useRouter,
  usePathname,
  useSearchParams,
} from "next/navigation";

import Link from "next/link";

import {
  Menu,
  X,
  LogIn,
  LogOut,
  LayoutDashboard,
  UserPlus,
  Search,
  ChevronDown,
  ChevronRight,
  Package,
  ArrowRight,
  Loader2,
} from "lucide-react";

import { Logo } from "@/components/shared/logo";

import {
  usePublicCategories,
  usePublicSubCategories,
  usePublicSearch,
  usePublicInventoryDetails,
} from "@/hooks/fetch/use-public";

import { useRelatedItems } from "@/hooks/useRelatedItems";

import { useAuth } from "@/context/auth-context";

import { ItemDetailsModal } from "@/components/shared/ItemDetailModal";

interface CustomerHeaderClientProps {
  initialUser: {
    id: string;
    email: string;
    role: string;
  } | null;
}

function CustomerHeaderContent({
  initialUser,
}: CustomerHeaderClientProps) {
  const [isMenuOpen, setIsMenuOpen] =
    useState(false);

  const [
    isProductsDesktopOpen,
    setIsProductsDesktopOpen,
  ] = useState(false);

  const [
    activeDesktopCategory,
    setActiveDesktopCategory,
  ] = useState<string | null>(null);

  const [
    isProductsMobileOpen,
    setIsProductsMobileOpen,
  ] = useState(false);

  const [
    activeMobileCategory,
    setActiveMobileCategory,
  ] = useState<string | null>(null);

  const [subSearchQuery, setSubSearchQuery] =
    useState("");

  const [
    globalSearchQuery,
    setGlobalSearchQuery,
  ] = useState("");

  const [debouncedQuery, setDebouncedQuery] =
    useState("");

  const [isSearchFocused, setIsSearchFocused] =
    useState(false);

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const { logout } = useAuth();

  const isAuthenticated = !!initialUser;

  const productId =
    searchParams.get("productId");

  /*
   * ============================================================
   * SEARCH DEBOUNCE
   * ============================================================
   */

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(globalSearchQuery);
    }, 300);

    return () => clearTimeout(handler);
  }, [globalSearchQuery]);

  /*
   * ============================================================
   * PUBLIC DATA
   * ============================================================
   */

  const {
    data: categories = [],
    isLoading: isCatsLoading,
  } = usePublicCategories();

  /*
   * Smart fetching:
   * Only grabs subcategories for the currently
   * hovered/tapped category.
   */

  const activeCatId =
    activeDesktopCategory ||
    activeMobileCategory ||
    (categories.length > 0
      ? categories[0].id
      : null);

  const {
    data: subCategories = [],
    isLoading: isSubsLoading,
  } = usePublicSubCategories(activeCatId);

  /*
   * Global autocomplete search.
   */

  const {
    data: searchResults = [],
    isFetching: isSearching,
  } = usePublicSearch(debouncedQuery);

  /*
   * Product modal hydration.
   */

  const {
    data: modalDetails,
    isLoading: isModalLoading,
  } = usePublicInventoryDetails(productId);

  const relatedItems =
    useRelatedItems(productId);

  const activeCategoryData =
    categories.find(
      (c: any) => c.id === activeCatId,
    );

  /*
   * ============================================================
   * MODAL
   * ============================================================
   */

  const handleCloseModal = () => {
    router.push("?", {
      scroll: false,
    });
  };

  const formatNaira = (amount: number) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  /*
   * ============================================================
   * ROUTE CHANGE EFFECT
   * ============================================================
   */

  useEffect(() => {
    setIsMenuOpen(false);
    setIsProductsDesktopOpen(false);
    setIsProductsMobileOpen(false);
    setActiveDesktopCategory(null);
    setActiveMobileCategory(null);
    setSubSearchQuery("");
    setIsSearchFocused(false);
  }, [pathname]);

  /*
   * ============================================================
   * CATEGORY SEARCH
   * ============================================================
   */

  const query =
    subSearchQuery.toLowerCase().trim();

  const filteredDesktopSubs =
    subCategories.filter(
      (sub: any) =>
        (sub.name || "")
          .toLowerCase()
          .includes(query),
    );

  const isWaitingForSearch =
    isSearching ||
    globalSearchQuery !== debouncedQuery;

  /*
   * ============================================================
   * DASHBOARD ROUTING
   * ============================================================
   *
   * BUYER       → /dashboard
   * VENDOR      → /vendor/Inventory
   * SUPERADMIN  → /admin
   * MARKETADMIN → /admin
   * ============================================================
   */

  const handleDashboardNavigation = () => {
    if (initialUser?.role === "BUYER") {
      router.push("/dashboard");
      return;
    }

    if (initialUser?.role === "VENDOR") {
      router.push("/vendor");
      return;
    }

    if (
      initialUser?.role === "SUPERADMIN" ||
      initialUser?.role === "MARKETADMIN"
    ) {
      router.push("/admin");
      return;
    }
  };

  /*
   * ============================================================
   * LOGOUT
   * ============================================================
   */

  const handleLogout = async () => {
    try {
      await logout();
      setIsMenuOpen(false);
    } catch (error) {
      console.error(
        "Logout failed:",
        error,
      );
    }
  };

  return (
    <>
      {/* ========================================================
          HEADER
      ======================================================== */}

      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm transition-all font-sans">
        <div className="hidden md:block bg-emerald-950 text-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 text-xs font-medium sm:px-6 lg:px-8">
            <div className="flex items-center gap-5">
              <span>+234 806 240 3632</span>
              <span>support@motorpartng.com</span>
              <span className="text-emerald-200">Nationwide Delivery in Nigeria</span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/products/all" className="hover:text-orange-300">Track Order</Link>
              <Link href="/#contact" className="hover:text-orange-300">Help Center</Link>
              <Link href="/signup" className="hover:text-orange-300">Become a Vendor</Link>
            </div>
          </div>
        </div>

        <div className="container max-w-7xl mx-auto px-4 py-3">

          <div className="flex flex-wrap items-center justify-between md:flex-nowrap gap-x-4 md:gap-8">

            {/* ==================================================
                LOGO
            ================================================== */}

            <div
              className="cursor-pointer shrink-0"
              onClick={() =>
                router.push("/")
              }
            >
              <Logo />
            </div>

            {/* ==================================================
                GLOBAL SEARCH
            ================================================== */}

            <div className="relative w-full order-last mt-3 md:mt-0 md:flex md:flex-1 md:max-w-md md:order-0">

              <div
                className={`flex w-full items-center bg-gray-100 border transition-all rounded-full px-4 py-2 ${
                  isSearchFocused
                    ? "bg-white border-tcolor ring-2 ring-brand/20"
                    : "border-transparent"
                }`}
              >

                {isSearching ? (
                  <Loader2 className="w-4 h-4 text-tcolor animate-spin shrink-0" />
                ) : (
                  <Search className="w-4 h-4 text-gray-400 shrink-0" />
                )}

                <input
                  type="text"
                  value={globalSearchQuery}
                  onChange={(e) =>
                    setGlobalSearchQuery(
                      e.target.value,
                    )
                  }
                  onFocus={() =>
                    setIsSearchFocused(true)
                  }
                  onBlur={() =>
                    setTimeout(
                      () =>
                        setIsSearchFocused(false),
                      200,
                    )
                  }
                  placeholder="Search Products, Markets or Vendors here"
                  className="w-full pl-2 bg-transparent outline-none text-sm text-gray-800 placeholder-gray-400"
                />

              </div>

              {/* ==================================================
                  SEARCH RESULTS
              ================================================== */}

              {isSearchFocused &&
                globalSearchQuery.trim()
                  .length > 0 && (
                  <div className="absolute top-full mt-2 w-full bg-white border border-slate-200 shadow-xl rounded-xl overflow-hidden flex flex-col z-50 animate-in fade-in slide-in-from-top-2">

                    {isWaitingForSearch ? (
                      <div className="py-8 flex justify-center">
                        <Loader2 className="w-6 h-6 animate-spin text-slate-300" />
                      </div>
                    ) : searchResults.length >
                      0 ? (
                      <>
                        {searchResults
                          .slice(0, 5)
                          .map(
                            (item: any) => {
                              const subCatId =
                                item.globalItem
                                  ?.subCategoryId;

                              return (
                                <div
                                  key={item.id}
                                  onMouseDown={(
                                    e,
                                  ) => {
                                    e.preventDefault();

                                    router.push(
                                      subCatId
                                        ? `/products/${subCatId}`
                                        : "/products/all",
                                    );

                                    setIsSearchFocused(
                                      false,
                                    );
                                  }}
                                  className="px-4 py-3 hover:bg-slate-50 border-b border-slate-100 last:border-none cursor-pointer flex items-center gap-3 transition-colors group"
                                >
                                  <Package className="w-4 h-4 text-slate-300 group-hover:text-tcolor" />

                                  <div className="flex-1">
                                    <p className="text-sm font-bold text-slate-800 group-hover:text-tcolor line-clamp-1">
                                      {item
                                        .globalItem
                                        ?.name ||
                                        "Unnamed Part"}
                                    </p>
                                  </div>
                                </div>
                              );
                            },
                          )}

                        <div
                          onMouseDown={(
                            e,
                          ) => {
                            e.preventDefault();

                            router.push(
                              `/products/all?search=${encodeURIComponent(
                                globalSearchQuery,
                              )}`,
                            );

                            setIsSearchFocused(
                              false,
                            );
                          }}
                          className="bg-slate-50 px-4 py-2 text-xs font-bold text-tcolor text-center uppercase tracking-widest cursor-pointer hover:bg-slate-100 transition-colors flex items-center justify-center gap-1"
                        >
                          See all results

                          <ArrowRight className="w-3 h-3" />
                        </div>
                      </>
                    ) : !isWaitingForSearch &&
                      globalSearchQuery.trim()
                        .length >= 3 ? (
                      <div className="px-4 py-6 text-center text-sm text-slate-500 italic">
                        No result found for "
                        {globalSearchQuery}"
                      </div>
                    ) : (
                      <div className="px-4 py-6 text-center text-sm text-slate-500 italic">
                        Enter at least 3 characters to
                        search
                      </div>
                    )}

                  </div>
                )}

            </div>

            {/* ==================================================
                DESKTOP NAVIGATION
            ================================================== */}

            <div className="hidden lg:flex items-center gap-6 shrink-0">

              <nav className="flex items-center gap-6 mr-2">

                {/* =================================================
                    PRODUCTS
                ================================================= */}

                <div
                  className="relative"
                  onMouseEnter={() =>
                    setIsProductsDesktopOpen(
                      true,
                    )
                  }
                  onMouseLeave={() => {
                    setIsProductsDesktopOpen(
                      false,
                    );

                    setActiveDesktopCategory(
                      null,
                    );

                    setSubSearchQuery("");
                  }}
                >

                  <button
                    type="button"
                    className="text-sm font-semibold text-slate-800 hover:text-emerald-700 transition-colors tracking-wide flex items-center gap-1 py-4 outline-none"
                  >
                    Products

                    <ChevronDown
                      className={`w-3 h-3 transition-transform ${
                        isProductsDesktopOpen
                          ? "rotate-180"
                          : ""
                      }`}
                    />
                  </button>

                  {isProductsDesktopOpen && (
                    <div className="absolute top-full left-1/2 -translate-x-1/2 mt-0 bg-white border border-slate-200 shadow-xl rounded-2xl overflow-hidden flex w-162.5 h-100 animate-in fade-in slide-in-from-top-2">

                      {/* =================================================
                          CATEGORY LIST
                      ================================================= */}

                      <div className="w-1/3 bg-slate-50 border-r border-slate-100 py-3 overflow-y-auto">

                        {isCatsLoading ? (
                          <div className="space-y-2 px-3">
                            {[
                              1,
                              2,
                              3,
                              4,
                              5,
                            ].map((i) => (
                              <div
                                key={i}
                                className="h-10 bg-slate-200 animate-pulse rounded-lg"
                              />
                            ))}
                          </div>
                        ) : (
                          categories.map(
                            (cat: any) => (
                              <div
                                key={cat.id}
                                onMouseEnter={() =>
                                  setActiveDesktopCategory(
                                    cat.id,
                                  )
                                }
                                className={`px-5 py-3 text-sm font-medium cursor-pointer flex justify-between items-center transition-colors ${
                                  activeDesktopCategory ===
                                    cat.id ||
                                  (!activeDesktopCategory &&
                                    activeCategoryData?.id ===
                                      cat.id)
                                    ? "bg-white text-tcolor border-l-2 border-tcolor shadow-sm"
                                    : "text-slate-600 hover:bg-slate-100 border-l-2 border-transparent"
                                }`}
                              >
                                {cat.name}

                                <ChevronRight className="w-3 h-3 opacity-50" />
                              </div>
                            ),
                          )
                        )}

                      </div>

                      {/* =================================================
                          SUBCATEGORY LIST
                      ================================================= */}

                      <div className="w-2/3 bg-white p-6 flex flex-col">

                        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4 gap-4">

                          {isCatsLoading ? (
                            <div className="h-4 w-24 bg-slate-200 animate-pulse rounded" />
                          ) : (
                            <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 shrink-0">
                              {activeCategoryData?.name}
                            </h4>
                          )}

                        </div>

                        <div className="grid grid-cols-2 gap-3 overflow-y-auto pr-2 flex-1 content-start">

                          {isSubsLoading ? (
                            [
                              1,
                              2,
                              3,
                              4,
                              5,
                              6,
                            ].map((i) => (
                              <div
                                key={i}
                                className="h-16 bg-slate-100 animate-pulse rounded-xl"
                              />
                            ))
                          ) : filteredDesktopSubs.length ===
                            0 ? (
                            <div className="col-span-2 text-center py-8">
                              <p className="text-sm text-slate-500 italic">
                                No sub-categories
                                match "
                                {
                                  subSearchQuery
                                }
                                ".
                              </p>
                            </div>
                          ) : (
                            filteredDesktopSubs.map(
                              (sub: any) => (
                                <Link
                                  key={sub.id}
                                  href={`/products/${sub.id}`}
                                  className="group p-3 rounded-xl hover:bg-slate-50 border border-slate-100 hover:border-brand/30 transition-all flex flex-col gap-1"
                                >
                                  <span className="text-sm font-bold text-slate-800 group-hover:text-tcolor transition-colors flex items-center gap-2">
                                    <Package className="w-3.5 h-3.5 text-slate-500 group-hover:text-tcolor" />

                                    {sub.name}
                                  </span>

                                  <span className="text-xs text-slate-600 line-clamp-1">
                                    {
                                      sub.description
                                    }
                                  </span>
                                </Link>
                              ),
                            )
                          )}

                        </div>

                      </div>

                    </div>
                  )}

                </div>

                {/* =================================================
                    MARKET
                ================================================= */}

                <Link
                  href="/markets"
                  className="text-sm font-medium text-gray-700 hover:text-tcolor transition-colors tracking-wide"
                >
                  Markets
                </Link>

                {/* =================================================
                    CONTACT US
                ================================================= */}

                <Link
                  href="/#contact"
                  className="text-sm font-medium text-gray-700 hover:text-tcolor transition-colors tracking-wide"
                >
                  Contact Us
                </Link>

              </nav>

              {/* ==================================================
                  AUTH ACTIONS / DASHBOARD
              ================================================== */}

              <div className="flex items-center gap-4 border-l pl-4 border-slate-200 min-w-35 justify-end">

                {isAuthenticated ? (
                  <>
                    {/* =================================================
                        DASHBOARD
                    ================================================= */}

                    <button
                      type="button"
                      onClick={
                        handleDashboardNavigation
                      }
                      className="text-sm font-bold text-tcolor flex items-center gap-1.5 hover:text-[#8a4a1c] transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4" />

                      Dashboard
                    </button>

                    {/* =================================================
                        LOG OUT
                    ================================================= */}

                    <button
                      type="button"
                      onClick={
                        handleLogout
                      }
                      className="bg-slate-100 text-slate-700 text-sm font-semibold px-5 py-2.5 rounded-full transition-all hover:bg-slate-200 flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />

                      Log Out
                    </button>
                  </>
                ) : (
                  <>
                    {/* =================================================
                        SIGN IN
                    ================================================= */}

                    <button
                      type="button"
                      onClick={() =>
                        router.push(
                          "/signin",
                        )
                      }
                      className="text-sm font-medium text-gray-700 flex items-center gap-2 hover:text-black transition-colors"
                    >
                      <LogIn className="w-4 h-4" />

                      Sign In
                    </button>

                    {/* =================================================
                        SIGN UP
                    ================================================= */}

                    <button
                      type="button"
                      onClick={() =>
                        router.push(
                          "/signup",
                        )
                      }
                      className="bg-orange-500 text-white text-sm font-semibold px-6 py-2.5 rounded-full transition-all shadow-md hover:shadow-lg flex items-center gap-2 hover:bg-orange-600"
                    >
                      <UserPlus className="w-4 h-4" />

                      Sign Up
                    </button>
                  </>
                )}

              </div>

            </div>

            {/* ==================================================
                MOBILE MENU TOGGLE
            ================================================== */}

            <button
              type="button"
              onClick={() =>
                setIsMenuOpen(
                  !isMenuOpen,
                )
              }
              className="lg:hidden p-2 text-gray-900 rounded-lg hover:bg-gray-100 transition-colors shrink-0"
            >
              {isMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>

          </div>

          {/* ======================================================
              MOBILE MENU
          ====================================================== */}

          {isMenuOpen && (
            <div className="lg:hidden mt-4 pb-4 space-y-4 border-t border-gray-100 pt-4 animate-in fade-in slide-in-from-top-4 h-[80vh] overflow-y-auto">

              {/* ==================================================
                  MOBILE PUBLIC NAVIGATION
              ================================================== */}

              <nav className="flex flex-col text-gray-700 px-2">

                {/* =================================================
                    MOBILE PRODUCTS
                ================================================= */}

                <div className="flex flex-col">

                  <button
                    type="button"
                    onClick={() =>
                      setIsProductsMobileOpen(
                        !isProductsMobileOpen,
                      )
                    }
                    className="px-4 py-3 text-sm font-medium flex justify-between items-center hover:bg-gray-50 rounded-lg"
                  >
                    Products

                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${
                        isProductsMobileOpen
                          ? "rotate-180 text-tcolor"
                          : "text-slate-400"
                      }`}
                    />
                  </button>

                  {isProductsMobileOpen && (
                    <div className="bg-slate-50 rounded-xl my-1 overflow-hidden border border-slate-100">

                      {isCatsLoading ? (
                        <div className="p-4 flex justify-center">
                          <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
                        </div>
                      ) : (
                        categories.map(
                          (cat: any) => {
                            const isCatActive =
                              activeMobileCategory ===
                              cat.id;

                            const filteredMobileSubs =
                              isCatActive
                                ? subCategories.filter(
                                    (
                                      sub: any,
                                    ) =>
                                      (
                                        sub.name ||
                                        ""
                                      )
                                        .toLowerCase()
                                        .includes(
                                          query,
                                        ),
                                  )
                                : [];

                            return (
                              <div
                                key={cat.id}
                                className="border-b border-slate-100 last:border-none"
                              >

                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveMobileCategory(
                                      isCatActive
                                        ? null
                                        : cat.id,
                                    );

                                    setSubSearchQuery(
                                      "",
                                    );
                                  }}
                                  className="w-full px-4 py-3 text-sm font-medium flex justify-between items-center hover:bg-slate-100"
                                >
                                  {cat.name}

                                  <ChevronDown
                                    className={`w-3 h-3 transition-transform ${
                                      isCatActive
                                        ? "rotate-180 text-tcolor"
                                        : "text-slate-400"
                                    }`}
                                  />
                                </button>

                                {isCatActive && (
                                  <div className="bg-white py-3 px-4 flex flex-col gap-2 border-t border-slate-100">

                                    {isSubsLoading ? (
                                      <div className="py-4 flex justify-center">
                                        <Loader2 className="w-4 h-4 animate-spin text-slate-300" />
                                      </div>
                                    ) : filteredMobileSubs.length >
                                      0 ? (
                                      filteredMobileSubs.map(
                                        (
                                          sub: any,
                                        ) => (
                                          <Link
                                            key={
                                              sub.id
                                            }
                                            href={`/products/${sub.id}`}
                                            className="py-2.5 px-3 text-sm text-slate-600 hover:text-tcolor hover:bg-slate-50 rounded-lg flex items-center gap-2 transition-colors border border-transparent hover:border-slate-100"
                                          >
                                            <Package className="w-3.5 h-3.5 opacity-50" />

                                            {
                                              sub.name
                                            }
                                          </Link>
                                        ),
                                      )
                                    ) : (
                                      <p className="text-xs text-slate-400 italic text-center py-3">
                                        No matches
                                        found.
                                      </p>
                                    )}

                                  </div>
                                )}

                              </div>
                            );
                          },
                        )
                      )}

                    </div>
                  )}

                </div>

                {/* =================================================
                    MOBILE MARKET
                ================================================= */}

                <Link
                  href="/market"
                  className="px-4 py-3 text-sm font-semibold text-slate-800 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg"
                >
                  Market
                </Link>

                {/* =================================================
                    MOBILE CONTACT
                ================================================= */}

                <Link
                  href="/#contact"
                  className="px-4 py-3 text-sm font-semibold text-slate-800 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg"
                >
                  Contact Us
                </Link>

              </nav>

              {/* ==================================================
                  MOBILE AUTH ACTIONS
              ================================================== */}

              <div className="flex flex-col gap-3 pt-4 px-4 border-t mt-4 border-slate-100">

                {isAuthenticated ? (
                  <>
                    {/* =================================================
                        MOBILE DASHBOARD
                    ================================================= */}

                    <button
                      type="button"
                      onClick={() => {
                        handleDashboardNavigation();
                        setIsMenuOpen(false);
                      }}
                      className="w-full flex items-center justify-center gap-2 py-3 border border-tcolor text-tcolor rounded-xl font-medium hover:bg-orange-50 transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4" />

                      Dashboard
                    </button>

                    {/* =================================================
                        MOBILE LOGOUT
                    ================================================= */}

                    <button
                      type="button"
                      onClick={
                        handleLogout
                      }
                      className="w-full flex items-center justify-center gap-2 py-3 bg-slate-100 text-slate-700 rounded-xl font-semibold hover:bg-slate-200 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />

                      Log Out
                    </button>
                  </>
                ) : (
                  <>
                    {/* =================================================
                        MOBILE SIGN IN
                    ================================================= */}

                    <button
                      type="button"
                      onClick={() => {
                        router.push(
                          "/signin",
                        );

                        setIsMenuOpen(
                          false,
                        );
                      }}
                      className="w-full flex items-center justify-center gap-2 py-3 border border-gray-200 rounded-xl font-medium text-gray-700 hover:bg-gray-50"
                    >
                      Sign In
                    </button>

                    {/* =================================================
                        MOBILE SIGN UP
                    ================================================= */}

                    <button
                      type="button"
                      onClick={() => {
                        router.push(
                          "/signup",
                        );

                        setIsMenuOpen(
                          false,
                        );
                      }}
                      className="w-full flex items-center justify-center gap-2 py-3 bg-orange-500 text-white rounded-xl font-semibold hover:bg-orange-600 transition-colors"
                    >
                      Sign Up
                    </button>
                  </>
                )}

              </div>

            </div>
          )}

        </div>
      </header>

      {/* ==========================================================
          PRODUCT DETAILS MODAL
      =========================================================== */}

      <ItemDetailsModal
        isOpen={!!productId}
        onClose={handleCloseModal}
        item={
          modalDetails?.inventoryItem ||
          null
        }
        globalItem={
          modalDetails?.globalItem ||
          null
        }
        shop={
          modalDetails?.shop ||
          null
        }
        market={
          modalDetails?.market ||
          null
        }
        relatedItems={relatedItems}
        isLoading={isModalLoading}
        onSelectItem={(id) =>
          router.push(
            `?productId=${id}`,
            {
              scroll: false,
            },
          )
        }
        formatNaira={formatNaira}
        onContact={(method) =>
          alert(
            `Contacting via ${method}`,
          )
        }
      />
    </>
  );
}

/* ================================================================
   PUBLIC CUSTOMER HEADER CLIENT
================================================================ */

export function CustomerHeaderClient({
  initialUser,
}: {
  initialUser: any;
}) {
  return (
    <Suspense
      fallback={
        <div className="h-16 w-full" />
      }
    >
      <CustomerHeaderContent
        initialUser={initialUser}
      />
    </Suspense>
  );
}