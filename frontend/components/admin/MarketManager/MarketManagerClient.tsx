"use client";

import { useMemo, useState } from "react";
import {
  Building2,
  ChevronRight,
  Edit3,
  Layers3,
  MapPin,
  Package,
  Plus,
  Search,
  Settings2,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";

import {
  useMarkets,
  useLanes,
  useCategories,
  useSubCategories,
  useGlobalItems,
  useCreateNode,
  useUpdateNode,
  useDeleteNode,
} from "@/hooks/fetch/use-taxonomy";

import {
  MarketSchema,
  LaneSchema,
  CategorySchema,
  SubCategorySchema,
  GlobalItemSchema,
} from "@/lib/validation/admin-schema";

type EntityType =
  | "market"
  | "lane"
  | "category"
  | "subcategory"
  | "item";

type ModalState = {
  type: EntityType | null;
  mode: "create" | "edit";
  id?: string;
};

type SelectionState = {
  marketId: string | null;
  laneId: string | null;
  catId: string | null;
  subCatId: string | null;
};

const EMPTY_SELECTION: SelectionState = {
  marketId: null,
  laneId: null,
  catId: null,
  subCatId: null,
};

export default function MarketManagerClient() {
  const [selected, setSelected] =
    useState<SelectionState>(EMPTY_SELECTION);

  const [search, setSearch] = useState("");

  const [modal, setModal] = useState<ModalState>({
    type: null,
    mode: "create",
  });

  // ==========================================
  // MASTER DATA
  // ==========================================

  const { data: markets = [], isLoading: marketsLoading } =
    useMarkets();

  const { data: lanes = [], isLoading: lanesLoading } =
    useLanes(selected.marketId);

  // IMPORTANT:
  // Categories are GLOBAL and are NOT filtered by Lane.
  const { data: categories = [], isLoading: categoriesLoading } =
    useCategories();

  const {
    data: subCategories = [],
    isLoading: subCategoriesLoading,
  } = useSubCategories(selected.catId);

  const {
    data: items = [],
    isLoading: itemsLoading,
  } = useGlobalItems(selected.subCatId);

  // ==========================================
  // MUTATIONS
  // ==========================================

  const createMarket = useCreateNode(["markets"]);
  const updateMarket = useUpdateNode(["markets"]);
  const deleteMarket = useDeleteNode(["markets"]);

  const createLane = useCreateNode([
    "lanes",
    selected.marketId,
  ]);

  const updateLane = useUpdateNode([
    "lanes",
    selected.marketId,
  ]);

  const deleteLane = useDeleteNode([
    "lanes",
    selected.marketId,
  ]);

  // Categories are global.
  const createCategory = useCreateNode(["categories"]);
  const updateCategory = useUpdateNode(["categories"]);
  const deleteCategory = useDeleteNode(["categories"]);

  const createSubCategory = useCreateNode([
    "subcategories",
    selected.catId,
  ]);

  const updateSubCategory = useUpdateNode([
    "subcategories",
    selected.catId,
  ]);

  const deleteSubCategory = useDeleteNode([
    "subcategories",
    selected.catId,
  ]);

  const createItem = useCreateNode([
    "items",
    selected.subCatId,
  ]);

  const updateItem = useUpdateNode([
    "items",
    selected.subCatId,
  ]);

  const deleteItem = useDeleteNode([
    "items",
    selected.subCatId,
  ]);

  // ==========================================
  // SELECTED RECORDS
  // ==========================================

  const selectedMarket = useMemo(
    () =>
      markets.find(
        (market: any) => market.id === selected.marketId,
      ),
    [markets, selected.marketId],
  );

  const selectedLane = useMemo(
    () =>
      lanes.find(
        (lane: any) => lane.id === selected.laneId,
      ),
    [lanes, selected.laneId],
  );

  const selectedCategory = useMemo(
    () =>
      categories.find(
        (category: any) => category.id === selected.catId,
      ),
    [categories, selected.catId],
  );

  const selectedSubCategory = useMemo(
    () =>
      subCategories.find(
        (subCategory: any) =>
          subCategory.id === selected.subCatId,
      ),
    [subCategories, selected.subCatId],
  );

  // ==========================================
  // FILTER MARKETS
  // ==========================================

  const filteredMarkets = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) {
      return markets;
    }

    return markets.filter((market: any) =>
      String(market.name || "")
        .toLowerCase()
        .includes(term),
    );
  }, [markets, search]);

  // ==========================================
  // MODAL
  // ==========================================

  const closeModal = () => {
    setModal({
      type: null,
      mode: "create",
    });
  };

  // ==========================================
  // SAVE ENTITY
  // ==========================================

  const saveEntity = async (data: any) => {
    try {
      if (!modal.type) return;

      // -----------------------------
      // MARKET
      // -----------------------------
      if (modal.type === "market") {
        if (modal.mode === "create") {
          await createMarket.mutateAsync({
            url: "/adminTaxonomy/markets",
            data,
          });
        } else if (modal.id) {
          await updateMarket.mutateAsync({
            url: `/adminTaxonomy/markets/${modal.id}`,
            data,
          });
        }
      }

      // -----------------------------
      // LANE
      // -----------------------------
      if (
        modal.type === "lane" &&
        selected.marketId
      ) {
        if (modal.mode === "create") {
          await createLane.mutateAsync({
            url: `/adminTaxonomy/markets/${selected.marketId}/lanes`,
            data,
          });
        } else if (modal.id) {
          await updateLane.mutateAsync({
            url: `/adminTaxonomy/lanes/${modal.id}`,
            data,
          });
        }
      }

      // -----------------------------
      // CATEGORY
      // -----------------------------
      if (modal.type === "category") {
        if (modal.mode === "create") {
          await createCategory.mutateAsync({
            url: "/adminTaxonomy/categories",
            data,
          });
        } else if (modal.id) {
          await updateCategory.mutateAsync({
            url: `/adminTaxonomy/categories/${modal.id}`,
            data,
          });
        }
      }

      // -----------------------------
      // SUB-CATEGORY
      // -----------------------------
      if (
        modal.type === "subcategory" &&
        selected.catId
      ) {
        if (modal.mode === "create") {
          await createSubCategory.mutateAsync({
            url: `/adminTaxonomy/categories/${selected.catId}/sub-categories`,
            data,
          });
        } else if (modal.id) {
          await updateSubCategory.mutateAsync({
            url: `/adminTaxonomy/sub-categories/${modal.id}`,
            data,
          });
        }
      }

      // -----------------------------
      // GLOBAL ITEM
      // -----------------------------
      if (
        modal.type === "item" &&
        selected.subCatId
      ) {
        if (modal.mode === "create") {
          await createItem.mutateAsync({
            url: `/adminTaxonomy/sub-categories/${selected.subCatId}/global-items`,
            data,
          });
        } else if (modal.id) {
          await updateItem.mutateAsync({
            url: `/adminTaxonomy/global-items/${modal.id}`,
            data,
          });
        }
      }

      toast.success(
        modal.mode === "create"
          ? "Created successfully"
          : "Updated successfully",
      );

      closeModal();
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to save changes.",
      );
    }
  };

  // ==========================================
  // DELETE ENTITY
  // ==========================================

  const deleteEntity = async (
    type: EntityType,
    id: string,
  ) => {
    if (type === "market") {
      await deleteMarket.mutateAsync(
        `/adminTaxonomy/markets/${id}`,
      );

      if (selected.marketId === id) {
        setSelected(EMPTY_SELECTION);
      }

      return;
    }

    if (type === "lane") {
      await deleteLane.mutateAsync(
        `/adminTaxonomy/lanes/${id}`,
      );

      if (selected.laneId === id) {
        setSelected((current) => ({
          ...current,
          laneId: null,
        }));
      }

      return;
    }

    if (type === "category") {
      await deleteCategory.mutateAsync(
        `/adminTaxonomy/categories/${id}`,
      );

      if (selected.catId === id) {
        setSelected((current) => ({
          ...current,
          catId: null,
          subCatId: null,
        }));
      }

      return;
    }

    if (type === "subcategory") {
      await deleteSubCategory.mutateAsync(
        `/adminTaxonomy/sub-categories/${id}`,
      );

      if (selected.subCatId === id) {
        setSelected((current) => ({
          ...current,
          subCatId: null,
        }));
      }

      return;
    }

    if (type === "item") {
      await deleteItem.mutateAsync(
        `/adminTaxonomy/global-items/${id}`,
      );

      return;
    }
  };

  // ==========================================
  // CONFIRM DELETE
  // ==========================================

  const confirmDelete = async (
    type: EntityType,
    id: string,
  ) => {
    const label =
      type === "market"
        ? "market"
        : type === "lane"
          ? "lane"
          : type === "category"
            ? "category"
            : type === "subcategory"
              ? "sub-category"
              : "global item";

    const confirmed = window.confirm(
      `Delete this ${label}? This action cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    try {
      await deleteEntity(type, id);

      toast.success(
        `${label.charAt(0).toUpperCase() + label.slice(1)} deleted successfully.`,
      );
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          `Unable to delete ${label}.`,
      );
    }
  };

  // ==========================================
  // MODAL SCHEMA
  // ==========================================

  const modalSchema =
    modal.type === "market"
      ? MarketSchema
      : modal.type === "lane"
        ? LaneSchema
        : modal.type === "category"
          ? CategorySchema
          : modal.type === "subcategory"
            ? SubCategorySchema
            : GlobalItemSchema;

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="h-[calc(100vh-0px)] bg-slate-100 flex flex-col">

      {/* ==========================================
          HEADER
      ========================================== */}

      <header className="border-b border-slate-200 bg-white px-6 py-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-slate-500 text-sm">
              <Settings2 className="w-4 h-4" />
              Super Admin
              <ChevronRight className="w-4 h-4" />
              Market & Catalog Management
            </div>

            <h1 className="text-2xl font-bold text-slate-900 mt-1">
              Market & Catalog Management
            </h1>

            <p className="text-sm text-slate-500 mt-1">
              Manage physical markets and lanes separately from the
              centralized automotive product catalogue.
            </p>
          </div>

          <button
            onClick={() =>
              setModal({
                type: "market",
                mode: "create",
              })
            }
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            <Plus className="w-4 h-4" />
            Create Market
          </button>
        </div>
      </header>

      {/* ==========================================
          MAIN CONTENT
      ========================================== */}

      <div className="flex-1 min-h-0 flex">

        {/* ==========================================
            LEFT: MARKETS
        ========================================== */}

        <aside className="w-[320px] shrink-0 border-r border-slate-200 bg-white flex flex-col">

          <div className="p-4 border-b border-slate-200">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />

              <input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search markets..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2.5 text-sm outline-none focus:border-slate-400"
              />
            </div>

            <div className="mt-3 text-xs text-slate-500">
              {markets.length} market
              {markets.length === 1 ? "" : "s"}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {marketsLoading ? (
              <div className="space-y-2">
                {[1, 2, 3, 4, 5].map((index) => (
                  <div
                    key={index}
                    className="h-16 rounded-xl bg-slate-100 animate-pulse"
                  />
                ))}
              </div>
            ) : filteredMarkets.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-400">
                No markets found.
              </div>
            ) : (
              filteredMarkets.map((market: any) => {
                const active =
                  selected.marketId === market.id;

                return (
                  <button
                    key={market.id}
                    onClick={() =>
                      setSelected({
                        marketId: market.id,
                        laneId: null,
                        catId: selected.catId,
                        subCatId: selected.subCatId,
                      })
                    }
                    className={`w-full text-left rounded-xl border px-4 py-3 transition ${
                      active
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 bg-white hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold truncate">
                          {market.name}
                        </p>

                        <p
                          className={`mt-1 text-xs ${
                            active
                              ? "text-slate-300"
                              : "text-slate-500"
                          }`}
                        >
                          {market.state}
                        </p>
                      </div>

                      <MapPin className="w-4 h-4 shrink-0 opacity-70" />
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* ==========================================
            RIGHT CONTENT
        ========================================== */}

        <main className="flex-1 min-w-0 overflow-y-auto">

          <div className="p-6 space-y-6">

            {/* ==========================================
                MARKET
            ========================================== */}

            {!selectedMarket ? (
              <div className="min-h-[260px] flex items-center justify-center">
                <div className="text-center max-w-md px-6">
                  <div className="mx-auto mb-4 w-14 h-14 rounded-2xl bg-slate-200 flex items-center justify-center">
                    <Building2 className="w-7 h-7 text-slate-500" />
                  </div>

                  <h2 className="text-lg font-bold text-slate-800">
                    Select a market
                  </h2>

                  <p className="text-sm text-slate-500 mt-2">
                    Choose a market from the left to manage its
                    physical lanes.
                  </p>
                </div>
              </div>
            ) : (
              <>
                {/* ==========================================
                    MARKET HEADER
                ========================================== */}

                <section className="rounded-2xl border border-slate-200 bg-white p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-slate-500">
                        <Building2 className="w-4 h-4" />
                        Market
                      </div>

                      <h2 className="text-2xl font-bold text-slate-900 mt-2">
                        {selectedMarket.name}
                      </h2>

                      <div className="flex items-center gap-2 mt-2 text-sm text-slate-500">
                        <MapPin className="w-4 h-4" />
                        {selectedMarket.address},{" "}
                        {selectedMarket.state}
                      </div>

                      {selectedMarket.description && (
                        <p className="mt-3 text-sm text-slate-600">
                          {selectedMarket.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">

                      <button
                        onClick={() =>
                          setModal({
                            type: "market",
                            mode: "edit",
                            id: selectedMarket.id,
                          })
                        }
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium hover:bg-slate-50"
                      >
                        <Edit3 className="w-4 h-4" />
                        Edit
                      </button>

                      <button
                        onClick={() =>
                          confirmDelete(
                            "market",
                            selectedMarket.id,
                          )
                        }
                        className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </button>

                    </div>
                  </div>
                </section>

                {/* ==========================================
                    LANES
                ========================================== */}

                <section className="rounded-2xl border border-slate-200 bg-white">

                  <SectionHeader
                    icon={<Layers3 className="w-4 h-4" />}
                    title="Lanes"
                    subtitle={`Physical lanes within ${selectedMarket.name}`}
                    action={
                      <button
                        onClick={() =>
                          setModal({
                            type: "lane",
                            mode: "create",
                          })
                        }
                        className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800"
                      >
                        <Plus className="w-4 h-4" />
                        Add Lane
                      </button>
                    }
                  />

                  <div className="p-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">

                    {lanesLoading ? (
                      [1, 2, 3, 4, 5, 6].map((index) => (
                        <div
                          key={index}
                          className="h-32 rounded-xl bg-slate-100 animate-pulse"
                        />
                      ))
                    ) : lanes.length === 0 ? (
                      <EmptyState
                        title="No lanes yet"
                        text="Create the first physical lane for this market."
                      />
                    ) : (
                      lanes.map((lane: any) => {
                        const active =
                          selected.laneId === lane.id;

                        return (
                          <div
                            key={lane.id}
                            className={`rounded-xl border p-4 ${
                              active
                                ? "border-slate-900 bg-slate-50"
                                : "border-slate-200"
                            }`}
                          >
                            <button
                              onClick={() =>
                                setSelected((current) => ({
                                  ...current,
                                  laneId:
                                    current.laneId === lane.id
                                      ? null
                                      : lane.id,
                                }))
                              }
                              className="w-full text-left"
                            >
                              <p className="font-semibold text-slate-900">
                                {lane.name}
                              </p>

                              {lane.description && (
                                <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                                  {lane.description}
                                </p>
                              )}
                            </button>

                            <div className="flex gap-2 mt-4 pt-3 border-t border-slate-100">

                              <button
                                onClick={() =>
                                  setModal({
                                    type: "lane",
                                    mode: "edit",
                                    id: lane.id,
                                  })
                                }
                                className="flex-1 rounded-lg bg-slate-100 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                              >
                                Edit
                              </button>

                              <button
                                onClick={() =>
                                  confirmDelete(
                                    "lane",
                                    lane.id,
                                  )
                                }
                                className="flex-1 rounded-lg bg-red-50 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                              >
                                Delete
                              </button>

                            </div>
                          </div>
                        );
                      })
                    )}

                  </div>
                </section>
              </>
            )}

            {/* ==========================================
                GLOBAL MASTER CATALOGUE
            ========================================== */}

            <section className="rounded-2xl border border-slate-200 bg-white">

              <SectionHeader
                icon={<Package className="w-4 h-4" />}
                title="Master Product Catalogue"
                subtitle="Global catalogue independent of market and lane"
                action={
                  <button
                    onClick={() =>
                      setModal({
                        type: "category",
                        mode: "create",
                      })
                    }
                    className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800"
                  >
                    <Plus className="w-4 h-4" />
                    Add Category
                  </button>
                }
              />

              {/* ------------------------------------------
                  CATEGORIES
              ------------------------------------------ */}

              <div className="p-4">

                {categoriesLoading ? (
                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {[1, 2, 3, 4, 5, 6].map((index) => (
                      <div
                        key={index}
                        className="h-28 rounded-xl bg-slate-100 animate-pulse"
                      />
                    ))}
                  </div>
                ) : (
                  <TaxonomySection
                    title="Categories"
                    subtitle="Standard categories available across the entire platform"
                    items={categories}
                    selectedId={selected.catId}
                    onSelect={(category: any) =>
                      setSelected((current) => ({
                        ...current,
                        catId: category.id,
                        subCatId: null,
                      }))
                    }
                    onAdd={() =>
                      setModal({
                        type: "category",
                        mode: "create",
                      })
                    }
                    onEdit={(id: string) =>
                      setModal({
                        type: "category",
                        mode: "edit",
                        id,
                      })
                    }
                    onDelete={(id: string) =>
                      confirmDelete("category", id)
                    }
                  />
                )}

              </div>

              {/* ------------------------------------------
                  SUB-CATEGORIES
              ------------------------------------------ */}

              {selectedCategory && (
                <div className="px-4 pb-4">

                  <TaxonomySection
                    title="Sub-Categories"
                    subtitle={`Standard sub-categories under ${selectedCategory.name}`}
                    items={subCategories}
                    selectedId={selected.subCatId}
                    onSelect={(subCategory: any) =>
                      setSelected((current) => ({
                        ...current,
                        subCatId: subCategory.id,
                      }))
                    }
                    onAdd={() =>
                      setModal({
                        type: "subcategory",
                        mode: "create",
                      })
                    }
                    onEdit={(id: string) =>
                      setModal({
                        type: "subcategory",
                        mode: "edit",
                        id,
                      })
                    }
                    onDelete={(id: string) =>
                      confirmDelete("subcategory", id)
                    }
                    loading={subCategoriesLoading}
                  />

                </div>
              )}

              {/* ------------------------------------------
                  GLOBAL ITEMS
              ------------------------------------------ */}

              {selectedSubCategory && (
                <div className="px-4 pb-4">

                  <TaxonomySection
                    title="Global Items"
                    subtitle={`Standardized products under ${selectedSubCategory.name}`}
                    items={items}
                    selectedId={null}
                    onSelect={() => undefined}
                    onAdd={() =>
                      setModal({
                        type: "item",
                        mode: "create",
                      })
                    }
                    onEdit={(id: string) =>
                      setModal({
                        type: "item",
                        mode: "edit",
                        id,
                      })
                    }
                    onDelete={(id: string) =>
                      confirmDelete("item", id)
                    }
                    renderItem={(item: any) => (
                      <div>
                        <p className="font-semibold text-slate-900">
                          {item.name}
                        </p>

                        {item.partNumber && (
                          <p className="mt-1 text-xs text-slate-500">
                            Part No: {item.partNumber}
                          </p>
                        )}

                        {item.description && (
                          <p className="mt-2 text-sm text-slate-600 line-clamp-2">
                            {item.description}
                          </p>
                        )}
                      </div>
                    )}
                    loading={itemsLoading}
                  />

                </div>
              )}

            </section>

          </div>
        </main>
      </div>

      {/* ==========================================
          ENTITY MODAL
      ========================================== */}

      {modal.type && (
        <EntityModal
          type={modal.type}
          mode={modal.mode}
          initialData={
            modal.type === "market"
              ? modal.id
                ? selectedMarket
                : undefined
              : modal.type === "lane"
                ? modal.id
                  ? lanes.find(
                      (lane: any) =>
                        lane.id === modal.id,
                    )
                  : undefined
                : modal.type === "category"
                  ? modal.id
                    ? categories.find(
                        (category: any) =>
                          category.id === modal.id,
                      )
                    : undefined
                  : modal.type === "subcategory"
                    ? modal.id
                      ? subCategories.find(
                          (subCategory: any) =>
                            subCategory.id === modal.id,
                        )
                      : undefined
                    : modal.id
                      ? items.find(
                          (item: any) =>
                            item.id === modal.id,
                        )
                      : undefined
          }
          schema={modalSchema}
          onClose={closeModal}
          onSave={saveEntity}
        />
      )}

    </div>
  );
}

// ==========================================
// SECTION HEADER
// ==========================================

function SectionHeader({
  icon,
  title,
  subtitle,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4">

      <div className="flex items-center gap-3">

        <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
          {icon}
        </div>

        <div>
          <h3 className="font-semibold text-slate-900">
            {title}
          </h3>

          <p className="text-xs text-slate-500">
            {subtitle}
          </p>
        </div>

      </div>

      {action}

    </div>
  );
}

// ==========================================
// TAXONOMY SECTION
// ==========================================

function TaxonomySection({
  title,
  subtitle,
  items,
  selectedId,
  onSelect,
  onAdd,
  onEdit,
  onDelete,
  renderItem,
  loading = false,
}: {
  title: string;
  subtitle: string;
  items: any[];
  selectedId: string | null;
  onSelect: (item: any) => void;
  onAdd: () => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  renderItem?: (item: any) => React.ReactNode;
  loading?: boolean;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white">

      <SectionHeader
        icon={<Layers3 className="w-4 h-4" />}
        title={title}
        subtitle={subtitle}
        action={
          <button
            onClick={onAdd}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold hover:bg-slate-50"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        }
      />

      <div className="p-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">

        {loading ? (
          [1, 2, 3].map((index) => (
            <div
              key={index}
              className="h-28 rounded-xl bg-slate-100 animate-pulse"
            />
          ))
        ) : items.length === 0 ? (
          <EmptyState
            title={`No ${title.toLowerCase()} yet`}
            text="Create the first item to continue building the master catalogue."
          />
        ) : (
          items.map((item: any) => (
            <div
              key={item.id}
              className={`rounded-xl border p-4 ${
                selectedId === item.id
                  ? "border-slate-900 bg-slate-50"
                  : "border-slate-200"
              }`}
            >

              <button
                onClick={() => onSelect(item)}
                className="w-full text-left"
              >
                {renderItem ? (
                  renderItem(item)
                ) : (
                  <>
                    <p className="font-semibold text-slate-900">
                      {item.name}
                    </p>

                    {item.description && (
                      <p className="mt-2 text-xs text-slate-500 line-clamp-2">
                        {item.description}
                      </p>
                    )}
                  </>
                )}
              </button>

              <div className="flex gap-2 mt-4 pt-3 border-t border-slate-100">

                <button
                  onClick={() => onEdit(item.id)}
                  className="flex-1 rounded-lg bg-slate-100 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                >
                  Edit
                </button>

                <button
                  onClick={() => onDelete(item.id)}
                  className="flex-1 rounded-lg bg-red-50 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                >
                  Delete
                </button>

              </div>

            </div>
          ))
        )}

      </div>
    </section>
  );
}

// ==========================================
// EMPTY STATE
// ==========================================

function EmptyState({
  title,
  text,
}: {
  title: string;
  text: string;
}) {
  return (
    <div className="col-span-full border border-dashed border-slate-300 rounded-xl py-12 text-center">

      <Package className="w-8 h-8 mx-auto text-slate-300" />

      <p className="mt-3 font-semibold text-slate-700">
        {title}
      </p>

      <p className="mt-1 text-sm text-slate-400">
        {text}
      </p>

    </div>
  );
}

// ==========================================
// ENTITY MODAL
// ==========================================

function EntityModal({
  type,
  mode,
  initialData,
  schema,
  onClose,
  onSave,
}: {
  type: EntityType;
  mode: "create" | "edit";
  initialData?: any;
  schema: any;
  onClose: () => void;
  onSave: (data: any) => Promise<void>;
}) {
  const [form, setForm] = useState<Record<string, any>>(
    initialData || {},
  );

  const [saving, setSaving] = useState(false);

  const configs: Record<EntityType, any> = {
    market: {
      title:
        mode === "create"
          ? "Create Market"
          : "Edit Market",

      fields: [
        {
          name: "name",
          label: "Market Name",
        },
        {
          name: "state",
          label: "State",
        },
        {
          name: "address",
          label: "Address",
          textarea: true,
        },
        {
          name: "description",
          label: "Description",
          textarea: true,
        },
      ],
    },

    lane: {
      title:
        mode === "create"
          ? "Create Lane"
          : "Edit Lane",

      fields: [
        {
          name: "name",
          label: "Lane Name",
        },
        {
          name: "description",
          label: "Description",
          textarea: true,
        },
      ],
    },

    category: {
      title:
        mode === "create"
          ? "Create Category"
          : "Edit Category",

      fields: [
        {
          name: "name",
          label: "Category Name",
        },
        {
          name: "description",
          label: "Description",
          textarea: true,
        },
      ],
    },

    subcategory: {
      title:
        mode === "create"
          ? "Create Sub-Category"
          : "Edit Sub-Category",

      fields: [
        {
          name: "name",
          label: "Sub-Category Name",
        },
        {
          name: "description",
          label: "Description",
          textarea: true,
        },
      ],
    },

    item: {
      title:
        mode === "create"
          ? "Create Global Item"
          : "Edit Global Item",

      fields: [
        {
          name: "name",
          label: "Item Name",
        },
        {
          name: "partNumber",
          label: "Part Number (Optional)",
        },
        {
          name: "description",
          label: "Description",
          textarea: true,
        },
      ],
    },
  };

  const config = configs[type];

  const submit = async () => {
    try {
      setSaving(true);

      const parsed = schema.parse(form);

      await onSave(parsed);
    } catch (error: any) {
      if (error?.issues) {
        toast.error(
          error.issues[0]?.message ||
            "Invalid form",
        );
      } else {
        toast.error(
          error?.response?.data?.message ||
            error?.message ||
            "Unable to save changes.",
        );
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-sm flex items-center justify-center p-4">

      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">

        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200">

          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {config.title}
            </h2>

            <p className="text-xs text-slate-500 mt-1">
              Enter the information below.
            </p>
          </div>

          <button
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-2 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>

        </div>

        <div className="p-6 space-y-4">

          {config.fields.map((field: any) => (
            <div key={field.name}>

              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                {field.label}
              </label>

              {field.textarea ? (
                <textarea
                  value={form[field.name] ?? ""}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      [field.name]:
                        event.target.value,
                    }))
                  }
                  rows={4}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400"
                />
              ) : (
                <input
                  value={form[field.name] ?? ""}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      [field.name]:
                        event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400"
                />
              )}

            </div>
          ))}

        </div>

        <div className="flex justify-end gap-3 px-6 py-4 border-t border-slate-200 bg-slate-50 rounded-b-2xl">

          <button
            onClick={onClose}
            disabled={saving}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            onClick={submit}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {saving ? (
              <span className="animate-pulse">
                Saving...
              </span>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                Save
              </>
            )}
          </button>

        </div>

      </div>

    </div>
  );
}