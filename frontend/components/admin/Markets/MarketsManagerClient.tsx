"use client";
import { NIGERIA_STATES_AND_LGAS } from "@/lib/constants/nigeriaData";
import { useMemo, useState } from "react";
import {
  Building2,
  ChevronRight,
  Edit3,
  Layers3,
  MapPin,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";

import {
  useMarkets,
  useLanes,
  useCreateNode,
  useUpdateNode,
  useDeleteNode,
} from "@/hooks/fetch/use-taxonomy";

import {
  MarketSchema,
  LaneSchema,
} from "@/lib/validation/admin-schema";

type ModalType = "market" | "lane" | null;

type ModalState = {
  type: ModalType;
  mode: "create" | "edit";
  id?: string;
};

type Market = {
  id: string;
  name: string;
  state: string;
  address: string;
  description?: string | null;
  status?: string;
};

type Lane = {
  id: string;
  marketId: string;
  name: string;
  description?: string | null;
  status?: string;
};

const EMPTY_MODAL: ModalState = {
  type: null,
  mode: "create",
};

export default function MarketsManagerClient() {
  const [selectedMarketId, setSelectedMarketId] =
    useState<string | null>(null);

  const [search, setSearch] = useState("");

  const [modal, setModal] =
    useState<ModalState>(EMPTY_MODAL);

  // ==========================================================
  // FETCHING
  // ==========================================================

  const {
    data: markets = [],
    isLoading: marketsLoading,
  } = useMarkets();

  const {
    data: lanes = [],
    isLoading: lanesLoading,
  } = useLanes(selectedMarketId);

  // ==========================================================
  // MUTATIONS
  // ==========================================================

  const createMarket = useCreateNode(["markets"]);
  const updateMarket = useUpdateNode(["markets"]);
  const deleteMarket = useDeleteNode(["markets"]);

  const createLane = useCreateNode([
    "lanes",
    selectedMarketId,
  ]);

  const updateLane = useUpdateNode([
    "lanes",
    selectedMarketId,
  ]);

  const deleteLane = useDeleteNode([
    "lanes",
    selectedMarketId,
  ]);

  // ==========================================================
  // SELECTED MARKET
  // ==========================================================

  const selectedMarket = useMemo(
    () =>
      markets.find(
        (market: Market) =>
          market.id === selectedMarketId,
      ),
    [markets, selectedMarketId],
  );

  // ==========================================================
  // SEARCH
  // ==========================================================

  const filteredMarkets = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) {
      return markets;
    }

    return markets.filter((market: Market) =>
      [
        market.name,
        market.state,
        market.address,
      ]
        .filter(Boolean)
        .some((value) =>
          String(value)
            .toLowerCase()
            .includes(term),
        ),
    );
  }, [markets, search]);

  // ==========================================================
  // MODAL
  // ==========================================================

  const openCreateMarket = () => {
    setModal({
      type: "market",
      mode: "create",
    });
  };

  const openEditMarket = () => {
    if (!selectedMarket) return;

    setModal({
      type: "market",
      mode: "edit",
      id: selectedMarket.id,
    });
  };

  const openCreateLane = () => {
    if (!selectedMarketId) {
      toast.error("Select a market first.");
      return;
    }

    setModal({
      type: "lane",
      mode: "create",
    });
  };

  const closeModal = () => {
    setModal(EMPTY_MODAL);
  };

  // ==========================================================
  // SAVE
  // ==========================================================

  const saveEntity = async (data: any) => {
    try {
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

        toast.success(
          modal.mode === "create"
            ? "Market created successfully."
            : "Market updated successfully.",
        );

        closeModal();
        return;
      }

      if (modal.type === "lane") {
        if (!selectedMarketId) {
          throw new Error(
            "Select a market first.",
          );
        }

        if (modal.mode === "create") {
          await createLane.mutateAsync({
            url: `/adminTaxonomy/markets/${selectedMarketId}/lanes`,
            data,
          });
        } else if (modal.id) {
          await updateLane.mutateAsync({
            url: `/adminTaxonomy/lanes/${modal.id}`,
            data,
          });
        }

        toast.success(
          modal.mode === "create"
            ? "Lane created successfully."
            : "Lane updated successfully.",
        );

        closeModal();
      }
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to save changes.",
      );
    }
  };

  // ==========================================================
  // DELETE MARKET
  // ==========================================================

  const handleDeleteMarket = async (
    market: Market,
  ) => {
    const confirmed = window.confirm(
      `Delete "${market.name}"?\n\nThis action cannot be undone.`,
    );

    if (!confirmed) return;

    try {
      await deleteMarket.mutateAsync(
        `/adminTaxonomy/markets/${market.id}`,
      );

      if (selectedMarketId === market.id) {
        setSelectedMarketId(null);
      }

      toast.success(
        "Market deleted successfully.",
      );
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          "Unable to delete market.",
      );
    }
  };

  // ==========================================================
  // DELETE LANE
  // ==========================================================

  const handleDeleteLane = async (
    lane: Lane,
  ) => {
    const confirmed = window.confirm(
      `Delete "${lane.name}"?\n\nThis action cannot be undone.`,
    );

    if (!confirmed) return;

    try {
      await deleteLane.mutateAsync(
        `/adminTaxonomy/lanes/${lane.id}`,
      );

      toast.success(
        "Lane deleted successfully.",
      );
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          "Unable to delete lane.",
      );
    }
  };

  return (
    <div className="min-h-[calc(100vh-68px)] bg-[#f5f7fa]">
      {/* ====================================================
          HEADER
      ==================================================== */}

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <Building2 className="h-4 w-4" />
                Super Admin
                <ChevronRight className="h-4 w-4" />
                Markets
              </div>

              <h1 className="mt-2 text-2xl font-bold text-[#172033]">
                Markets & Lanes
              </h1>

              <p className="mt-1 max-w-3xl text-sm text-slate-500">
                Manage physical automobile markets and
                their operational lanes independently from
                the central product catalogue.
              </p>
            </div>

            <button
              type="button"
              onClick={openCreateMarket}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#172033] px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" />
              Add Market
            </button>
          </div>
        </div>
      </header>

      {/* ====================================================
          WORKSPACE
      ==================================================== */}

      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-4 p-4 sm:p-6 lg:grid-cols-[340px_minmax(0,1fr)] lg:p-8">
        {/* ==================================================
            MARKET LIST
        ================================================== */}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-4">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-slate-500" />

              <h2 className="font-semibold text-slate-900">
                Markets
              </h2>

              <span className="ml-auto rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-500">
                {markets.length}
              </span>
            </div>

            <div className="relative mt-3">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search markets..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#d2834b]"
              />
            </div>
          </div>

          <div className="max-h-[680px] overflow-y-auto p-3">
            {marketsLoading ? (
              <div className="space-y-2">
                {[1, 2, 3, 4, 5].map(
                  (item) => (
                    <div
                      key={item}
                      className="h-20 animate-pulse rounded-xl bg-slate-100"
                    />
                  ),
                )}
              </div>
            ) : filteredMarkets.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center">
                <Building2 className="mx-auto h-8 w-8 text-slate-300" />

                <p className="mt-3 text-sm font-semibold text-slate-600">
                  No markets found
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredMarkets.map(
                  (market: Market) => {
                    const active =
                      market.id ===
                      selectedMarketId;

                    return (
                      <button
                        key={market.id}
                        type="button"
                        onClick={() =>
                          setSelectedMarketId(
                            market.id,
                          )
                        }
                        className={`w-full rounded-xl border p-4 text-left transition ${
                          active
                            ? "border-[#d2834b] bg-orange-50"
                            : "border-slate-200 bg-white hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p
                              className={`font-semibold ${
                                active
                                  ? "text-[#c56f36]"
                                  : "text-slate-900"
                              }`}
                            >
                              {market.name}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {market.state}
                            </p>

                            <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                              {market.address}
                            </p>
                          </div>

                          <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
                        </div>
                      </button>
                    );
                  },
                )}
              </div>
            )}
          </div>
        </section>

        {/* ==================================================
            MARKET DETAILS
        ================================================== */}

        <section className="min-w-0">
          {!selectedMarket ? (
            <div className="flex min-h-[520px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
              <div className="max-w-md px-6 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
                  <Building2 className="h-8 w-8 text-slate-400" />
                </div>

                <h2 className="mt-4 text-lg font-bold text-slate-800">
                  Select a market
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Select a market from the left to
                  manage its details and physical lanes.
                </p>

                <button
                  type="button"
                  onClick={openCreateMarket}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#172033] px-4 py-2.5 text-sm font-semibold text-white"
                >
                  <Plus className="h-4 w-4" />
                  Create Market
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Market details */}

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <Building2 className="h-4 w-4" />
                      Market
                    </div>

                    <h2 className="mt-2 text-2xl font-bold text-[#172033]">
                      {selectedMarket.name}
                    </h2>

                    <div className="mt-2 flex items-start gap-2 text-sm text-slate-500">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0" />

                      <span>
                        {selectedMarket.address},{" "}
                        {selectedMarket.state}
                      </span>
                    </div>

                    {selectedMarket.description && (
                      <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-600">
                        {selectedMarket.description}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={openEditMarket}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Edit3 className="h-4 w-4" />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleDeleteMarket(
                          selectedMarket,
                        )
                      }
                      className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>

              {/* Lanes */}

              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                      <Layers3 className="h-4 w-4" />
                    </div>

                    <div>
                      <h3 className="font-semibold text-slate-900">
                        Physical Lanes
                      </h3>

                      <p className="text-xs text-slate-500">
                        Lanes within {selectedMarket.name}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={openCreateLane}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#172033] px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800"
                  >
                    <Plus className="h-4 w-4" />
                    Add Lane
                  </button>
                </div>

                <div className="p-5">
                  {lanesLoading ? (
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      {[1, 2, 3, 4, 5, 6].map(
                        (item) => (
                          <div
                            key={item}
                            className="h-36 animate-pulse rounded-xl bg-slate-100"
                          />
                        ),
                      )}
                    </div>
                  ) : lanes.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 p-12 text-center">
                      <Layers3 className="mx-auto h-8 w-8 text-slate-300" />

                      <p className="mt-3 text-sm font-semibold text-slate-600">
                        No lanes yet
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Create the first physical lane
                        for this market.
                      </p>
                    </div>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      {lanes.map(
                        (lane: Lane) => (
                          <div
                            key={lane.id}
                            className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm"
                          >
                            <div className="flex items-start gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-[#c56f36]">
                                <Layers3 className="h-4 w-4" />
                              </div>

                              <div className="min-w-0">
                                <h4 className="font-semibold text-slate-900">
                                  {lane.name}
                                </h4>

                                {lane.description && (
                                  <p className="mt-1 line-clamp-3 text-xs leading-5 text-slate-500">
                                    {lane.description}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                              <button
                                type="button"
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
                                type="button"
                                onClick={() =>
                                  handleDeleteLane(
                                    lane,
                                  )
                                }
                                className="flex-1 rounded-lg bg-red-50 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        ),
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* ====================================================
          MODAL
      ==================================================== */}

      {modal.type && (
        <EntityModal
          type={modal.type}
          mode={modal.mode}
          initialData={
            modal.type === "market"
              ? modal.id
                ? selectedMarket
                : undefined
              : modal.id
                ? lanes.find(
                    (lane: Lane) =>
                      lane.id === modal.id,
                  )
                : undefined
          }
          onClose={closeModal}
          onSave={saveEntity}
        />
      )}
    </div>
  );
}

// ============================================================
// ENTITY MODAL
// ============================================================

function EntityModal({
  type,
  mode,
  initialData,
  onClose,
  onSave,
}: {
  type: "market" | "lane";
  mode: "create" | "edit";
  initialData?: any;
  onClose: () => void;
  onSave: (data: any) => Promise<void>;
}) {
  const [form, setForm] = useState({
    name: initialData?.name || "",
    state: initialData?.state || "",
    address: initialData?.address || "",
    description: initialData?.description || "",
  });

  const [saving, setSaving] =
    useState(false);

  const isMarket = type === "market";

  const title = isMarket
    ? mode === "create"
      ? "Create Market"
      : "Edit Market"
    : mode === "create"
      ? "Create Lane"
      : "Edit Lane";

  const schema = isMarket
    ? MarketSchema
    : LaneSchema;

  const submit = async () => {
    try {
      setSaving(true);

      const parsed = schema.parse(
        form,
      );

      await onSave(parsed);

      onClose();
    } catch (error: any) {
      if (error?.issues?.length) {
        toast.error(
          error.issues[0]?.message ||
            "Please correct the form.",
        );
      } else if (
        !error?.response
      ) {
        toast.error(
          error?.message ||
            "Unable to save changes.",
        );
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {title}
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Enter the information below.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-2 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          <Field
            label={
              isMarket
                ? "Market Name"
                : "Lane Name"
            }
            value={form.name}
            onChange={(value) =>
              setForm((current) => ({
                ...current,
                name: value,
              }))
            }
            placeholder={
              isMarket
                ? "e.g. Enugu Main Auto Market"
                : "e.g. Japanese Lane"
            }
          />

          {isMarket && (
            <>
              <div>
  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
    State
  </label>

  <select
    value={form.state}
    onChange={(event) =>
      setForm((current) => ({
        ...current,
        state: event.target.value,
      }))
    }
    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#d2834b]"
  >
    <option value="">Select Nigerian State</option>

    {Object.keys(NIGERIA_STATES_AND_LGAS)
      .sort()
      .map((state) => (
        <option key={state} value={state}>
          {state}
        </option>
      ))}
  </select>
</div>

              <Field
                label="Address"
                value={form.address}
                onChange={(value) =>
                  setForm((current) => ({
                    ...current,
                    address: value,
                  }))
                }
                placeholder="Market address"
                textarea
              />
            </>
          )}

          <Field
            label="Description"
            value={form.description}
            onChange={(value) =>
              setForm((current) => ({
                ...current,
                description: value,
              }))
            }
            placeholder="Optional description"
            textarea
          />
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={submit}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#172033] px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  textarea = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  textarea?: boolean;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      {textarea ? (
        <textarea
          value={value}
          onChange={(event) =>
            onChange(event.target.value)
          }
          placeholder={placeholder}
          rows={4}
          className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#d2834b]"
        />
      ) : (
        <input
          value={value}
          onChange={(event) =>
            onChange(event.target.value)
          }
          placeholder={placeholder}
          className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#d2834b]"
        />
      )}
    </div>
  );
}