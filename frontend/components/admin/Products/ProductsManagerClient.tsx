"use client";

import { useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  ImagePlus,
  Loader2,
  Package,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { apiClient } from "@/lib/auth/api-client";

type Category = {
  id: string;
  name: string;
  description?: string | null;
  status?: string;
};

type SubCategory = {
  id: string;
  categoryId: string;
  name: string;
  description?: string | null;
  status?: string;
};

type GlobalItemImage = {
  id: string;
  globalItemId: string;
  imageUrl: string;
  objectKey: string;
  isPrimary: boolean;
  createdAt: string;
  updatedAt: string;
};

type GlobalItem = {
  id: string;
  subCategoryId: string;
  name: string;
  description?: string | null;
  images?: GlobalItemImage[];
};

type ModalType =
  | "category"
  | "subcategory"
  | "item"
  | "image"
  | null;

type ModalState = {
  type: ModalType;
  mode: "create" | "edit";
  id?: string;
};

const emptyModal: ModalState = {
  type: null,
  mode: "create",
};

export default function ProductsManagerClient() {
  const queryClient = useQueryClient();

  const [selectedCategoryId, setSelectedCategoryId] =
    useState<string | null>(null);

  const [selectedSubCategoryId, setSelectedSubCategoryId] =
    useState<string | null>(null);

  const [selectedGlobalItemId, setSelectedGlobalItemId] =
    useState<string | null>(null);

  const [search, setSearch] = useState("");

  const [modal, setModal] = useState<ModalState>(emptyModal);

  // ============================================================
  // CATEGORIES
  // ============================================================

  const {
    data: categories = [],
    isLoading: categoriesLoading,
  } = useQuery<Category[]>({
    queryKey: ["admin-products", "categories"],
    queryFn: async () => {
      const response = await apiClient.get(
        "/adminTaxonomy/categories",
      );

      return response.data;
    },
  });

  // ============================================================
  // SUB-CATEGORIES
  // ============================================================

  const {
    data: subCategories = [],
    isLoading: subCategoriesLoading,
  } = useQuery<SubCategory[]>({
    queryKey: [
      "admin-products",
      "subcategories",
      selectedCategoryId,
    ],
    enabled: !!selectedCategoryId,
    queryFn: async () => {
      const response = await apiClient.get(
        `/adminTaxonomy/categories/${selectedCategoryId}/sub-categories`,
      );

      return response.data;
    },
  });

  // ============================================================
  // GLOBAL ITEMS
  // ============================================================

  const {
    data: globalItems = [],
    isLoading: globalItemsLoading,
  } = useQuery<GlobalItem[]>({
    queryKey: [
      "admin-products",
      "global-items",
      selectedSubCategoryId,
    ],
    enabled: !!selectedSubCategoryId,
    queryFn: async () => {
      const response = await apiClient.get(
        `/adminTaxonomy/sub-categories/${selectedSubCategoryId}/global-items`,
      );

      return response.data;
    },
  });

  // ============================================================
  // IMAGES
  // ============================================================

  const {
    data: images = [],
    isLoading: imagesLoading,
  } = useQuery<GlobalItemImage[]>({
    queryKey: [
      "admin-products",
      "global-item-images",
      selectedGlobalItemId,
    ],
    enabled: !!selectedGlobalItemId,
    queryFn: async () => {
      const response = await apiClient.get(
        `/adminTaxonomy/global-items/${selectedGlobalItemId}/images`,
      );

      return response.data;
    },
  });

  // ============================================================
  // MUTATIONS
  // ============================================================

  const createCategory = useMutation({
    mutationFn: async (data: {
      name: string;
      description?: string;
    }) => {
      return apiClient.post(
        "/adminTaxonomy/categories",
        data,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["admin-products", "categories"],
      });

      toast.success("Category created successfully.");
      setModal(emptyModal);
    },
  });

  const updateCategory = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: {
        name: string;
        description?: string;
      };
    }) => {
      return apiClient.patch(
        `/adminTaxonomy/categories/${id}`,
        data,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["admin-products", "categories"],
      });

      toast.success("Category updated successfully.");
      setModal(emptyModal);
    },
  });

  const deleteCategory = useMutation({
    mutationFn: async (id: string) => {
      return apiClient.delete(
        `/adminTaxonomy/categories/${id}`,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["admin-products", "categories"],
      });

      setSelectedCategoryId(null);
      setSelectedSubCategoryId(null);
      setSelectedGlobalItemId(null);

      toast.success("Category deleted.");
    },
  });

  const createSubCategory = useMutation({
    mutationFn: async ({
      categoryId,
      data,
    }: {
      categoryId: string;
      data: {
        name: string;
        description?: string;
      };
    }) => {
      return apiClient.post(
        `/adminTaxonomy/categories/${categoryId}/sub-categories`,
        data,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          "admin-products",
          "subcategories",
          selectedCategoryId,
        ],
      });

      toast.success("Sub-category created successfully.");
      setModal(emptyModal);
    },
  });

  const updateSubCategory = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: {
        name: string;
        description?: string;
      };
    }) => {
      return apiClient.patch(
        `/adminTaxonomy/sub-categories/${id}`,
        data,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          "admin-products",
          "subcategories",
          selectedCategoryId,
        ],
      });

      toast.success("Sub-category updated successfully.");
      setModal(emptyModal);
    },
  });

  const deleteSubCategory = useMutation({
    mutationFn: async (id: string) => {
      return apiClient.delete(
        `/adminTaxonomy/sub-categories/${id}`,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          "admin-products",
          "subcategories",
          selectedCategoryId,
        ],
      });

      setSelectedSubCategoryId(null);
      setSelectedGlobalItemId(null);

      toast.success("Sub-category deleted.");
    },
  });

  const createGlobalItem = useMutation({
    mutationFn: async ({
      subCategoryId,
      data,
    }: {
      subCategoryId: string;
      data: {
        name: string;
        description?: string;
      };
    }) => {
      return apiClient.post(
        `/adminTaxonomy/sub-categories/${subCategoryId}/global-items`,
        data,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          "admin-products",
          "global-items",
          selectedSubCategoryId,
        ],
      });

      toast.success("Global Item created successfully.");
      setModal(emptyModal);
    },
  });

  const updateGlobalItem = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: {
        name: string;
        description?: string;
      };
    }) => {
      return apiClient.patch(
        `/adminTaxonomy/global-items/${id}`,
        data,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          "admin-products",
          "global-items",
          selectedSubCategoryId,
        ],
      });

      toast.success("Global Item updated successfully.");
      setModal(emptyModal);
    },
  });

  const deleteGlobalItem = useMutation({
    mutationFn: async (id: string) => {
      return apiClient.delete(
        `/adminTaxonomy/global-items/${id}`,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          "admin-products",
          "global-items",
          selectedSubCategoryId,
        ],
      });

      setSelectedGlobalItemId(null);

      toast.success("Global Item deleted.");
    },
  });

  const createImage = useMutation({
    mutationFn: async ({
      globalItemId,
      imageUrl,
      objectKey,
      isPrimary,
    }: {
      globalItemId: string;
      imageUrl: string;
      objectKey: string;
      isPrimary: boolean;
    }) => {
      return apiClient.post(
        `/adminTaxonomy/global-items/${globalItemId}/images`,
        {
          imageUrl,
          objectKey,
          isPrimary,
        },
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          "admin-products",
          "global-item-images",
          selectedGlobalItemId,
        ],
      });

      queryClient.invalidateQueries({
        queryKey: [
          "admin-products",
          "global-items",
          selectedSubCategoryId,
        ],
      });

      toast.success("Global image uploaded successfully.");
      setModal(emptyModal);
    },
  });

  const setPrimaryImage = useMutation({
    mutationFn: async ({
      globalItemId,
      imageId,
    }: {
      globalItemId: string;
      imageId: string;
    }) => {
      return apiClient.patch(
        `/adminTaxonomy/global-items/${globalItemId}/images/${imageId}`,
        {
          isPrimary: true,
        },
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          "admin-products",
          "global-item-images",
          selectedGlobalItemId,
        ],
      });

      queryClient.invalidateQueries({
        queryKey: [
          "admin-products",
          "global-items",
          selectedSubCategoryId,
        ],
      });

      toast.success("Primary image updated.");
    },
  });

  const deleteImage = useMutation({
    mutationFn: async ({
      globalItemId,
      imageId,
    }: {
      globalItemId: string;
      imageId: string;
    }) => {
      return apiClient.delete(
        `/adminTaxonomy/global-items/${globalItemId}/images/${imageId}`,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          "admin-products",
          "global-item-images",
          selectedGlobalItemId,
        ],
      });

      queryClient.invalidateQueries({
        queryKey: [
          "admin-products",
          "global-items",
          selectedSubCategoryId,
        ],
      });

      toast.success("Global image deleted.");
    },
  });

  // ============================================================
  // SELECTED RECORDS
  // ============================================================

  const selectedCategory = useMemo(
    () =>
      categories.find(
        (item) => item.id === selectedCategoryId,
      ),
    [categories, selectedCategoryId],
  );

  const selectedSubCategory = useMemo(
    () =>
      subCategories.find(
        (item) => item.id === selectedSubCategoryId,
      ),
    [subCategories, selectedSubCategoryId],
  );

  const selectedGlobalItem = useMemo(
    () =>
      globalItems.find(
        (item) => item.id === selectedGlobalItemId,
      ),
    [globalItems, selectedGlobalItemId],
  );

  const filteredCategories = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) {
      return categories;
    }

    return categories.filter((category) =>
      category.name.toLowerCase().includes(term),
    );
  }, [categories, search]);

  // ============================================================
  // CATEGORY SELECTION
  // ============================================================

  const handleSelectCategory = (id: string) => {
    setSelectedCategoryId(id);
    setSelectedSubCategoryId(null);
    setSelectedGlobalItemId(null);
  };

  const handleSelectSubCategory = (id: string) => {
    setSelectedSubCategoryId(id);
    setSelectedGlobalItemId(null);
  };

  // ============================================================
  // DELETE CONFIRMATION
  // ============================================================

 const handleDelete = (
  type: "category" | "subcategory" | "item" | "image",
  id: string,
) => {
  if (type === "image") {
    const image = images.find(
      (item) => item.id === id,
    );

    if (image?.isPrimary && images.length > 1) {
      toast.error(
        "Set another image as primary before deleting this image.",
      );
      return;
    }
  }

  if (
    !window.confirm(
      "This action cannot be undone. Continue?",
    )
  ) {
    return;
  }

  if (type === "category") {
    deleteCategory.mutate(id);
    return;
  }

  if (type === "subcategory") {
    deleteSubCategory.mutate(id);
    return;
  }

  if (type === "item") {
    deleteGlobalItem.mutate(id);
    return;
  }

  if (
    type === "image" &&
    selectedGlobalItemId
  ) {
    deleteImage.mutate({
      globalItemId: selectedGlobalItemId,
      imageId: id,
    });
  }
};

  return (
    <div className="min-h-[calc(100vh-68px)] bg-[#f5f7fa]">
      {/* ======================================================
          HEADER
      ====================================================== */}

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <Package className="h-4 w-4" />
                Super Admin
                <ChevronRight className="h-4 w-4" />
                Products
              </div>

              <h1 className="mt-2 text-2xl font-bold text-[#172033]">
                Central Product Catalogue
              </h1>

              <p className="mt-1 max-w-3xl text-sm text-slate-500">
                Manage the platform-wide catalogue independently
                from vendor inventory, markets, and lanes.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                setModal({
                  type: "category",
                  mode: "create",
                })
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#172033] px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" />
              Add Category
            </button>
          </div>
        </div>
      </header>

      {/* ======================================================
          WORKSPACE
      ====================================================== */}

      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-4 p-4 sm:p-6 lg:grid-cols-[280px_300px_minmax(0,1fr)] lg:p-8">
        {/* ====================================================
            CATEGORIES
        ==================================================== */}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-4">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-slate-500" />
              <h2 className="font-semibold text-slate-900">
                Categories
              </h2>
            </div>

            <div className="relative mt-3">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search categories..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-slate-400"
              />
            </div>
          </div>

          <div className="max-h-[620px] overflow-y-auto p-3">
            {categoriesLoading ? (
              <LoadingState />
            ) : filteredCategories.length === 0 ? (
              <EmptyState text="No categories found." />
            ) : (
              <div className="space-y-2">
                {filteredCategories.map((category) => {
                  const active =
                    category.id === selectedCategoryId;

                  return (
                    <div
                      key={category.id}
                      className={`rounded-xl border p-3 ${
                        active
                          ? "border-[#d2834b] bg-orange-50"
                          : "border-slate-200"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          handleSelectCategory(category.id)
                        }
                        className="w-full text-left"
                      >
                        <p
                          className={`font-semibold ${
                            active
                              ? "text-[#c56f36]"
                              : "text-slate-900"
                          }`}
                        >
                          {category.name}
                        </p>

                        {category.description && (
                          <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                            {category.description}
                          </p>
                        )}
                      </button>

                      <div className="mt-3 flex gap-2 border-t border-slate-100 pt-3">
                        <button
                          type="button"
                          onClick={() =>
                            setModal({
                              type: "category",
                              mode: "edit",
                              id: category.id,
                            })
                          }
                          className="flex-1 rounded-lg bg-slate-100 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                        >
                          <Pencil className="mx-auto h-3.5 w-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleDelete(
                              "category",
                              category.id,
                            )
                          }
                          className="flex-1 rounded-lg bg-red-50 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
                        >
                          <Trash2 className="mx-auto h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* ====================================================
            SUB-CATEGORIES
        ==================================================== */}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 p-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <ChevronDown className="h-4 w-4 text-slate-500" />
                <h2 className="font-semibold text-slate-900">
                  Sub-Categories
                </h2>
              </div>

              <p className="mt-1 truncate text-xs text-slate-500">
                {selectedCategory?.name ||
                  "Select a category"}
              </p>
            </div>

            {selectedCategoryId && (
              <button
                type="button"
                onClick={() =>
                  setModal({
                    type: "subcategory",
                    mode: "create",
                  })
                }
                className="rounded-lg bg-[#172033] p-2 text-white hover:bg-slate-800"
                title="Add sub-category"
              >
                <Plus className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="max-h-[620px] overflow-y-auto p-3">
            {!selectedCategoryId ? (
              <EmptyState text="Select a category to view its sub-categories." />
            ) : subCategoriesLoading ? (
              <LoadingState />
            ) : subCategories.length === 0 ? (
              <EmptyState text="No sub-categories yet." />
            ) : (
              <div className="space-y-2">
                {subCategories.map((subCategory) => {
                  const active =
                    subCategory.id === selectedSubCategoryId;

                  return (
                    <div
                      key={subCategory.id}
                      className={`rounded-xl border p-3 ${
                        active
                          ? "border-[#d2834b] bg-orange-50"
                          : "border-slate-200"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          handleSelectSubCategory(
                            subCategory.id,
                          )
                        }
                        className="w-full text-left"
                      >
                        <p
                          className={`font-semibold ${
                            active
                              ? "text-[#c56f36]"
                              : "text-slate-900"
                          }`}
                        >
                          {subCategory.name}
                        </p>

                        {subCategory.description && (
                          <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                            {subCategory.description}
                          </p>
                        )}
                      </button>

                      <div className="mt-3 flex gap-2 border-t border-slate-100 pt-3">
                        <button
                          type="button"
                          onClick={() =>
                            setModal({
                              type: "subcategory",
                              mode: "edit",
                              id: subCategory.id,
                            })
                          }
                          className="flex-1 rounded-lg bg-slate-100 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleDelete(
                              "subcategory",
                              subCategory.id,
                            )
                          }
                          className="flex-1 rounded-lg bg-red-50 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* ====================================================
            GLOBAL ITEMS + IMAGES
        ==================================================== */}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-slate-500" />
                  <h2 className="font-semibold text-slate-900">
                    Global Items
                  </h2>
                </div>

                <p className="mt-1 truncate text-xs text-slate-500">
                  {selectedSubCategory?.name ||
                    "Select a sub-category"}
                </p>
              </div>

              {selectedSubCategoryId && (
                <button
                  type="button"
                  onClick={() =>
                    setModal({
                      type: "item",
                      mode: "create",
                    })
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#172033] px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <Plus className="h-4 w-4" />
                  Add Global Item
                </button>
              )}
            </div>
          </div>

          <div className="max-h-[620px] overflow-y-auto p-4">
            {!selectedSubCategoryId ? (
              <EmptyState text="Select a sub-category to manage Global Items." />
            ) : globalItemsLoading ? (
              <LoadingState />
            ) : globalItems.length === 0 ? (
              <EmptyState text="No Global Items yet." />
            ) : (
              <div className="space-y-4">
                {globalItems.map((item) => {
                  const active =
                    item.id === selectedGlobalItemId;

                  const primary =
                    images.find(
                      (image) => image.isPrimary,
                    ) ||
                    item.images?.find(
                      (image) => image.isPrimary,
                    );

                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl border p-4 ${
                        active
                          ? "border-[#d2834b] ring-1 ring-orange-100"
                          : "border-slate-200"
                      }`}
                    >
                      <div className="flex gap-4">
                        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                          {primary?.imageUrl ? (
                            <img
                              src={primary.imageUrl}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center">
                              <Package className="h-7 w-7 text-slate-300" />
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setSelectedGlobalItemId(
                              item.id,
                            )
                          }
                          className="min-w-0 flex-1 text-left"
                        >
                          <p className="font-semibold text-slate-900">
                            {item.name}
                          </p>

                          <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                            {item.description ||
                              "No description provided."}
                          </p>

                          {primary && (
                            <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                              <Star className="h-3.5 w-3.5 fill-current" />
                              Primary image set
                            </span>
                          )}
                        </button>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedGlobalItemId(
                              item.id,
                            )
                          }
                          className="rounded-lg bg-orange-50 px-3 py-2 text-xs font-semibold text-[#c56f36] hover:bg-orange-100"
                        >
                          Manage Images
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setModal({
                              type: "item",
                              mode: "edit",
                              id: item.id,
                            })
                          }
                          className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleDelete("item", item.id)
                          }
                          className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
                        >
                          Delete
                        </button>
                      </div>

                      {active && (
                        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <h3 className="font-semibold text-slate-900">
                                Global Images
                              </h3>

                              <p className="text-xs text-slate-500">
                                Canonical catalogue imagery for this
                                Global Item.
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                setModal({
                                  type: "image",
                                  mode: "create",
                                })
                              }
                              className="inline-flex items-center gap-2 rounded-lg bg-[#172033] px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                            >
                              <ImagePlus className="h-4 w-4" />
                              Upload
                            </button>
                          </div>

                          <div className="mt-4">
                            {imagesLoading ? (
                              <LoadingState />
                            ) : images.length === 0 ? (
                              <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center">
                                <ImagePlus className="mx-auto h-7 w-7 text-slate-300" />
                                <p className="mt-2 text-sm font-semibold text-slate-600">
                                  No global images yet
                                </p>
                                <p className="mt-1 text-xs text-slate-400">
                                  Upload the canonical image that
                                  represents this catalogue item.
                                </p>
                              </div>
                            ) : (
                              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                                {images.map((image) => (
                                  <div
                                    key={image.id}
                                    className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                                  >
                                    <div className="aspect-square bg-slate-100">
                                      <img
                                        src={image.imageUrl}
                                        alt={item.name}
                                        className="h-full w-full object-cover"
                                      />
                                    </div>

                                    <div className="p-3">
                                      {image.isPrimary ? (
                                        <div className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-bold text-emerald-700">
                                          <Check className="h-3 w-3" />
                                          Primary
                                        </div>
                                      ) : (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setPrimaryImage.mutate(
                                              {
                                                globalItemId:
                                                  item.id,
                                                imageId:
                                                  image.id,
                                              },
                                            )
                                          }
                                          disabled={
                                            setPrimaryImage.isPending
                                          }
                                          className="text-xs font-semibold text-[#c56f36] hover:underline"
                                        >
                                          Set as primary
                                        </button>
                                      )}

                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleDelete(
                                            "image",
                                            image.id,
                                          )
                                        }
                                        className="mt-2 flex w-full items-center justify-center gap-1 rounded-lg bg-red-50 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                        Delete
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* ======================================================
          MODAL
      ====================================================== */}

      {modal.type && (
        <CatalogueModal
          modal={modal}
          categories={categories}
          subCategories={subCategories}
          globalItems={globalItems}
          selectedCategoryId={selectedCategoryId}
          selectedSubCategoryId={selectedSubCategoryId}
          selectedGlobalItemId={selectedGlobalItemId}
          onClose={() => setModal(emptyModal)}
          onSave={async (data) => {
            try {
              if (modal.type === "category") {
                if (modal.mode === "create") {
                  await createCategory.mutateAsync(data);
                } else if (modal.id) {
                  await updateCategory.mutateAsync({
                    id: modal.id,
                    data,
                  });
                }
                return;
              }

              if (modal.type === "subcategory") {
                if (!selectedCategoryId) {
                  throw new Error(
                    "Select a category first.",
                  );
                }

                if (modal.mode === "create") {
                  await createSubCategory.mutateAsync({
                    categoryId: selectedCategoryId,
                    data,
                  });
                } else if (modal.id) {
                  await updateSubCategory.mutateAsync({
                    id: modal.id,
                    data,
                  });
                }

                return;
              }

              if (modal.type === "item") {
                if (!selectedSubCategoryId) {
                  throw new Error(
                    "Select a sub-category first.",
                  );
                }

                if (modal.mode === "create") {
                  await createGlobalItem.mutateAsync({
                    subCategoryId: selectedSubCategoryId,
                    data,
                  });
                } else if (modal.id) {
                  await updateGlobalItem.mutateAsync({
                    id: modal.id,
                    data,
                  });
                }

                return;
              }

              if (modal.type === "image") {
                if (!selectedGlobalItemId) {
                  throw new Error(
                    "Select a Global Item first.",
                  );
                }

                const file = data.file as File;

                if (!file) {
                  throw new Error(
                    "Please select an image.",
                  );
                }

                if (!file.type.startsWith("image/")) {
                  throw new Error(
                    "Only image files are allowed.",
                  );
                }

                if (file.size > 5 * 1024 * 1024) {
                  throw new Error(
                    "Image must not exceed 5MB.",
                  );
                }

                const uploadResponse =
                  await apiClient.post(
                    "/storage/upload-url",
                    {
                      fileName: file.name,
                      contentType: file.type,
                      folder: `global-items/${selectedGlobalItemId}`,
                    },
                  );

                const {
                  uploadUrl,
                  objectKey,
                  publicUrl,
                } = uploadResponse.data;

                await fetch(uploadUrl, {
                  method: "PUT",
                  headers: {
                    "Content-Type": file.type,
                  },
                  body: file,
                });

                await createImage.mutateAsync({
                  globalItemId:
                    selectedGlobalItemId,
                  imageUrl: publicUrl,
                  objectKey,
                  isPrimary:
                    Boolean(data.isPrimary),
                });

                return;
              }
            } catch (error: any) {
              toast.error(
                error?.response?.data?.message ||
                  error?.message ||
                  "Unable to save changes.",
              );
              throw error;
            }
          }}
        />
      )}
    </div>
  );
}

// ============================================================
// MODAL
// ============================================================

function CatalogueModal({
  modal,
  categories,
  subCategories,
  globalItems,
  selectedCategoryId,
  selectedSubCategoryId,
  selectedGlobalItemId,
  onClose,
  onSave,
}: {
  modal: ModalState;
  categories: Category[];
  subCategories: SubCategory[];
  globalItems: GlobalItem[];
  selectedCategoryId: string | null;
  selectedSubCategoryId: string | null;
  selectedGlobalItemId: string | null;
  onClose: () => void;
  onSave: (data: any) => Promise<void>;
}) {
  const [form, setForm] = useState<any>(() => {
    if (modal.type === "category") {
      const record = categories.find(
        (item) => item.id === modal.id,
      );

      return {
        name: record?.name || "",
        description: record?.description || "",
      };
    }

    if (modal.type === "subcategory") {
      const record = subCategories.find(
        (item) => item.id === modal.id,
      );

      return {
        name: record?.name || "",
        description: record?.description || "",
      };
    }

    if (modal.type === "item") {
      const record = globalItems.find(
        (item) => item.id === modal.id,
      );

      return {
        name: record?.name || "",
        description: record?.description || "",
      };
    }

    return {
      file: null,
      isPrimary: true,
    };
  });

  const [saving, setSaving] = useState(false);

  const title =
    modal.type === "category"
      ? modal.mode === "create"
        ? "Create Category"
        : "Edit Category"
      : modal.type === "subcategory"
        ? modal.mode === "create"
          ? "Create Sub-Category"
          : "Edit Sub-Category"
        : modal.type === "item"
          ? modal.mode === "create"
            ? "Create Global Item"
            : "Edit Global Item"
          : "Upload Global Image";

  const submit = async () => {
    try {
      setSaving(true);

      if (
        modal.type !== "image" &&
        !String(form.name || "").trim()
      ) {
        throw new Error("Name is required.");
      }

      await onSave(form);
    } catch (error: any) {
      toast.error(
        error?.message ||
          "Unable to complete this action.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {title}
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {modal.type === "image"
                ? "Upload canonical catalogue imagery."
                : "Enter the catalogue information below."}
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
          {modal.type === "image" ? (
            <>
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Global Image
                </label>

                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) =>
                    setForm((current: any) => ({
                      ...current,
                      file:
                        event.target.files?.[0] ||
                        null,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm"
                />
              </div>

              <label className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                <input
                  type="checkbox"
                  checked={Boolean(form.isPrimary)}
                  onChange={(event) =>
                    setForm((current: any) => ({
                      ...current,
                      isPrimary:
                        event.target.checked,
                    }))
                  }
                />

                <span className="text-sm font-semibold text-slate-700">
                  Set as primary image
                </span>
              </label>

              {selectedGlobalItemId && (
                <p className="text-xs text-slate-400">
                  Images are stored in Cloudflare R2 and the
                  catalogue metadata is stored in PostgreSQL.
                </p>
              )}
            </>
          ) : (
            <>
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Name
                </label>

                <input
                  value={form.name || ""}
                  onChange={(event) =>
                    setForm((current: any) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  placeholder={
                    modal.type === "category"
                      ? "e.g. Braking System"
                      : modal.type === "subcategory"
                        ? "e.g. Brake Pads"
                        : "e.g. Front Brake Pad"
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#d2834b]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Description
                </label>

                <textarea
                  value={form.description || ""}
                  onChange={(event) =>
                    setForm((current: any) => ({
                      ...current,
                      description:
                        event.target.value,
                    }))
                  }
                  rows={4}
                  placeholder="Describe the catalogue entity..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#d2834b]"
                />
              </div>

              <div className="rounded-xl bg-orange-50 p-3 text-xs text-orange-800">
                {modal.type === "item"
                  ? "Global Items are generic catalogue entities. Do not enter a vendor part number here. Vendor-specific part numbers belong to Vendor Inventory."
                  : modal.type === "category"
                    ? "Categories are global master data shared across the entire platform."
                    : "This Sub-Category belongs to the selected global Category."}
              </div>
            </>
          )}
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
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Check className="h-4 w-4" />
                Save
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="space-y-2">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="h-16 animate-pulse rounded-xl bg-slate-100"
        />
      ))}
    </div>
  );
}

function EmptyState({
  text,
}: {
  text: string;
}) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 px-4 py-12 text-center">
      <Package className="mx-auto h-7 w-7 text-slate-300" />
      <p className="mt-3 text-sm font-semibold text-slate-600">
        {text}
      </p>
    </div>
  );
}