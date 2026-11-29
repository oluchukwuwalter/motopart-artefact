"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import Link from "next/link";

import {
  AlertTriangle,
  Camera,
  Check,
  ChevronRight,
  Edit3,
  Home,
  ImagePlus,
  Loader2,
  Package,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";

import { toast } from "sonner";

import {
  useAddInventoryItem,
  useRemoveInventoryItem,
  useUpdateInventoryItem,
  useVendorProfile,
} from "@/hooks/fetch/use-vendor-onboarding";

import {
  useCategories,
  useGlobalItems,
  useSubCategories,
} from "@/hooks/fetch/use-taxonomy";

import { CAR_MAKES } from "@/lib/constants/globalconstants";
import { uploadImageToR2 } from "@/lib/r2";


// ============================================================
// TYPES
// ============================================================

interface Category {
  id: string;
  name: string;
  status?: string;
}

interface SubCategory {
  id: string;
  categoryId: string;
  name: string;
  status?: string;
}

interface GlobalItem {
  id: string;
  subCategoryId: string;
  name: string;
  description?: string;
  partNumber?: string | null;
}

interface InventoryItem {
  id: string;
  shopId: string;
  globalItemId: string;
  image?: string;
  vehicleMake: string;
  vehicleModel: string;
  description?: string;
  price: string | number;
  qtyAvailable: number;

  globalItem?: {
    id: string;
    name: string;
    description?: string;
    partNumber?: string | null;
    subCategory?: {
      id: string;
      name: string;
      category?: {
        id: string;
        name: string;
      };
    };
  };
}

// ============================================================
// FORM STATE
// ============================================================

interface InventoryForm {
  categoryId: string;
  subCategoryId: string;
  globalItemId: string;

  make: string;
  model: string;
  description: string;

  price: string;
  quantity: string;

  image: string;
}


// ============================================================
// EMPTY FORM
// ============================================================

const emptyForm: InventoryForm = {
  categoryId: "",
  subCategoryId: "",
  globalItemId: "",
  make: "",
  model: "",
  description: "",
  price: "",
  quantity: "",
  image: "",
};


// ============================================================
// MAIN COMPONENT
// ============================================================

export default function VendorInventory() {
  const {
    data: profileData,
    isLoading: profileLoading,
  } = useVendorProfile();

  const {
    data: categories = [],
    isLoading: categoriesLoading,
  } = useCategories();

  const [selectedCategoryId, setSelectedCategoryId] =
    useState<string | null>(null);

  const [selectedSubCategoryId, setSelectedSubCategoryId] =
    useState<string | null>(null);

  const {
    data: subCategories = [],
    isLoading: subCategoriesLoading,
  } = useSubCategories(
    selectedCategoryId,
  );

  const {
    data: globalItems = [],
    isLoading: globalItemsLoading,
  } = useGlobalItems(
    selectedSubCategoryId,
  );

  const addInventory =
    useAddInventoryItem();

  const updateInventory =
    useUpdateInventoryItem();

  const removeInventory =
    useRemoveInventoryItem();


  // ============================================================
  // LOCAL STATE
  // ============================================================

  const [inventory, setInventory] =
    useState<InventoryItem[]>([]);

  const [search, setSearch] =
    useState("");

  const [isModalOpen, setIsModalOpen] =
    useState(false);

  const [editingItem, setEditingItem] =
    useState<InventoryItem | null>(null);

  const [form, setForm] =
    useState<InventoryForm>(emptyForm);

  const [imageUploading, setImageUploading] =
    useState(false);

  const [deleteTarget, setDeleteTarget] =
    useState<InventoryItem | null>(null);

  const imageInputRef =
    useRef<HTMLInputElement | null>(null);


  // ============================================================
  // READ INVENTORY FROM PROFILE
  // ============================================================

  useEffect(() => {
    const data =
      profileData?.inventory ||
      profileData?.shop?.inventory ||
      [];

    setInventory(data);
  }, [profileData]);


  // ============================================================
  // FILTER
  // ============================================================

  const filteredInventory =
    inventory.filter((item) => {
      const query =
        search.toLowerCase().trim();

      if (!query) {
        return true;
      }

      const globalName =
        item.globalItem?.name || "";

      return [
        globalName,
        item.vehicleMake,
        item.vehicleModel,
        item.description || "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });


  // ============================================================
  // FORMAT PRICE
  // ============================================================

  const formatNaira = (
    amount: string | number,
  ) => {
    const numeric =
      Number(amount) || 0;

    return new Intl.NumberFormat(
      "en-NG",
      {
        style: "currency",
        currency: "NGN",
        maximumFractionDigits: 0,
      },
    ).format(numeric);
  };


  // ============================================================
  // OPEN ADD
  // ============================================================

  const openAddModal = () => {
    setEditingItem(null);
    setForm(emptyForm);

    setSelectedCategoryId(null);
    setSelectedSubCategoryId(null);

    setIsModalOpen(true);
  };


  // ============================================================
  // OPEN EDIT
  // ============================================================

  const openEditModal = (
    item: InventoryItem,
  ) => {
    const categoryId =
      item.globalItem?.subCategory?.category?.id ||
      "";

    const subCategoryId =
      item.globalItem?.subCategory?.id ||
      "";

    setEditingItem(item);

    setSelectedCategoryId(
      categoryId || null,
    );

    setSelectedSubCategoryId(
      subCategoryId || null,
    );

    setForm({
      categoryId,
      subCategoryId,
      globalItemId:
        item.globalItemId || "",
      make:
        item.vehicleMake || "",
      model:
        item.vehicleModel || "",
      description:
        item.description || "",
      price:
        String(item.price ?? ""),
      quantity:
        String(item.qtyAvailable ?? ""),
      image:
        item.image || "",
    });

    setIsModalOpen(true);
  };


  // ============================================================
  // CLOSE MODAL
  // ============================================================

  const closeModal = () => {
    if (
      addInventory.isPending ||
      updateInventory.isPending ||
      imageUploading
    ) {
      return;
    }

    setIsModalOpen(false);
    setEditingItem(null);
    setForm(emptyForm);

    setSelectedCategoryId(null);
    setSelectedSubCategoryId(null);
  };


  // ============================================================
  // CHANGE CATEGORY
  // ============================================================

  const handleCategoryChange = (
    value: string,
  ) => {
    setSelectedCategoryId(
      value || null,
    );

    setSelectedSubCategoryId(null);

    setForm((current) => ({
      ...current,
      categoryId: value,
      subCategoryId: "",
      globalItemId: "",
    }));
  };


  // ============================================================
  // CHANGE SUBCATEGORY
  // ============================================================

  const handleSubCategoryChange = (
    value: string,
  ) => {
    setSelectedSubCategoryId(
      value || null,
    );

    setForm((current) => ({
      ...current,
      subCategoryId: value,
      globalItemId: "",
    }));
  };


  // ============================================================
  // GLOBAL ITEM
  // ============================================================

  const selectedGlobalItem =
    globalItems.find(
      (item: GlobalItem) =>
        item.id === form.globalItemId,
    );


  // ============================================================
  // INPUT CHANGE
  // ============================================================

  const updateField = <
    K extends keyof InventoryForm
  >(
    field: K,
    value: InventoryForm[K],
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };


  // ============================================================
  // IMAGE UPLOAD
  // ============================================================

  const handleImageUpload = async (
    file?: File,
  ) => {
    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      toast.error(
        "Please select an image file.",
      );
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error(
        "Image must not exceed 5MB.",
      );
      return;
    }

    setImageUploading(true);

    try {
      const imageUrl =
        await uploadImageToR2(
          file,
          "vendors/inventory",
        );

      updateField(
        "image",
        imageUrl,
      );

      toast.success(
        "Inventory image uploaded.",
      );
    } catch (error: any) {
      toast.error(
        error?.message ||
          "Image upload failed.",
      );
    } finally {
      setImageUploading(false);
    }
  };


  // ============================================================
  // SUBMIT
  // ============================================================

  const handleSubmit = async () => {
    if (!form.globalItemId) {
      toast.error(
        "Please select a global item.",
      );
      return;
    }

    if (!form.make.trim()) {
      toast.error(
        "Please select a vehicle make.",
      );
      return;
    }

    if (!form.model.trim()) {
      toast.error(
        "Vehicle model is required.",
      );
      return;
    }

    if (!form.price) {
      toast.error(
        "Price is required.",
      );
      return;
    }

    if (!form.quantity) {
      toast.error(
        "Quantity is required.",
      );
      return;
    }

    const price =
      Number(form.price);

    const quantity =
      Number(form.quantity);

    if (
      Number.isNaN(price) ||
      price < 0
    ) {
      toast.error(
        "Please enter a valid price.",
      );
      return;
    }

    if (
      Number.isNaN(quantity) ||
      quantity < 0
    ) {
      toast.error(
        "Please enter a valid quantity.",
      );
      return;
    }

    try {
      if (editingItem) {
  await updateInventory.mutateAsync({
    id: editingItem.id,
    data: {
      make: form.make.trim(),
      model: form.model.trim(),
      description: form.description.trim() || undefined,
      price,
      quantity,
      image: form.image || undefined,
    },
  });

  toast.success(
    "Inventory item updated successfully.",
  );
} else {
        await addInventory.mutateAsync({
          globalItemId:
            form.globalItemId,
          make:
            form.make.trim(),
          model:
            form.model.trim(),
          description:
            form.description.trim() ||
            undefined,
          price,
          quantity,
          image:
            form.image || undefined,
        });

        toast.success(
          "Inventory item added successfully.",
        );
      }

      closeModal();
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to save inventory item.",
      );
    }
  };


  // ============================================================
  // DELETE
  // ============================================================

  const confirmDelete = async () => {
    if (!deleteTarget) {
      return;
    }

    try {
      await removeInventory.mutateAsync(
        deleteTarget.id,
      );

      toast.success(
        "Inventory item deleted successfully.",
      );

      setDeleteTarget(null);
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          "Unable to delete inventory item.",
      );
    }
  };


  // ============================================================
  // LOADING
  // ============================================================

  if (profileLoading) {
    return (
      <div className="min-h-[60vh] bg-[#f5f7fa]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="h-8 w-64 animate-pulse rounded-lg bg-slate-200" />

          <div className="mt-6 h-24 animate-pulse rounded-2xl bg-white" />

          <div className="mt-4 h-64 animate-pulse rounded-2xl bg-white" />
        </div>
      </div>
    );
  }


  // ============================================================
  // PAGE
  // ============================================================

  return (
    <div className="min-h-[calc(100vh-68px)] bg-[#f5f7fa]">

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
              Inventory
            </span>
          </div>


          {/* ==================================================
              PAGE HEADER
          =================================================== */}

          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">

            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-50 ring-1 ring-orange-100">
                <Package className="h-6 w-6 text-[#d2834b]" />
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#d2834b]">
                  Vendor Workspace
                </p>

                <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                  Inventory Setup
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                  Manage the products you offer,
                  including vehicle application,
                  pricing, quantity and product images.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#d2834b] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#b06a38] hover:shadow-md"
            >
              <Plus className="h-4 w-4" />
              Add Inventory Item
            </button>

          </div>


          {/* ==================================================
              CONTENT FRAME
          =================================================== */}

          <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_12px_40px_rgba(15,23,42,0.06)]">

            {/* =================================================
                FRAME HEADER
            ================================================== */}

            <div className="border-b border-slate-200 bg-gradient-to-r from-white to-slate-50 px-6 py-5 lg:px-8">

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Your Inventory
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    {inventory.length} listing
                    {inventory.length === 1
                      ? ""
                      : "s"}
                    currently available.
                  </p>
                </div>

                <div className="relative w-full sm:w-72">
                  <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                  <input
                    value={search}
                    onChange={(event) =>
                      setSearch(
                        event.target.value,
                      )
                    }
                    placeholder="Search inventory..."
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#d2834b] focus:ring-4 focus:ring-orange-100"
                  />
                </div>

              </div>
            </div>


            {/* =================================================
                INVENTORY LIST
            ================================================== */}

            <div className="p-4 sm:p-6 lg:p-8">

              {filteredInventory.length === 0 ? (
                <EmptyInventory
                  hasSearch={
                    search.trim().length > 0
                  }
                  onAdd={
                    openAddModal
                  }
                />
              ) : (
                <div className="overflow-hidden rounded-2xl border border-slate-200">
                  <div className="max-h-[62vh] overflow-auto">
                    <table className="min-w-[980px] w-full border-collapse text-left">
                      <thead className="sticky top-0 z-10 bg-slate-50">
                        <tr className="border-b border-slate-200">
                          <th className="px-4 py-3 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                            Item
                          </th>
                          <th className="px-4 py-3 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                            Category
                          </th>
                          <th className="px-4 py-3 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                            Sub-Category
                          </th>
                          <th className="px-4 py-3 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                            Vehicle
                          </th>
                          <th className="px-4 py-3 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                            Price
                          </th>
                          <th className="px-4 py-3 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                            Qty
                          </th>
                          <th className="px-4 py-3 text-right text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                            Actions
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100 bg-white">
                        {filteredInventory.map((item) => (
                          <tr
                            key={item.id}
                            className="transition hover:bg-orange-50/30"
                          >
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                                  {item.image ? (
                                    <img
                                      src={item.image}
                                      alt={item.globalItem?.name || "Inventory item"}
                                      className="h-full w-full object-cover"
                                    />
                                  ) : (
                                    <div className="flex h-full w-full items-center justify-center">
                                      <Package className="h-5 w-5 text-slate-300" />
                                    </div>
                                  )}
                                </div>

                                <div className="min-w-0">
                                  <p
                                    className="max-w-[230px] truncate text-sm font-bold text-slate-900"
                                    title={item.globalItem?.name || "Inventory Item"}
                                  >
                                    {item.globalItem?.name || "Inventory Item"}
                                  </p>
                                  {item.globalItem?.partNumber && (
                                    <p className="mt-0.5 text-[10px] font-medium text-slate-400">
                                      Part No: {item.globalItem.partNumber}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </td>

                            <td className="px-4 py-3 align-middle">
                              <span className="text-xs font-semibold text-slate-700">
                                {item.globalItem?.subCategory?.category?.name || "—"}
                              </span>
                            </td>

                            <td className="px-4 py-3 align-middle">
                              <span className="text-xs text-slate-600">
                                {item.globalItem?.subCategory?.name || "—"}
                              </span>
                            </td>

                            <td className="px-4 py-3 align-middle">
                              <div>
                                <p className="text-xs font-bold text-slate-800">
                                  {item.vehicleMake} {item.vehicleModel}
                                </p>
                              </div>
                            </td>

                            <td className="px-4 py-3 align-middle">
                              <p className="text-xs font-extrabold text-slate-900">
                                {formatNaira(item.price)}
                              </p>
                            </td>

                            <td className="px-4 py-3 align-middle">
                              <span className="inline-flex min-w-9 justify-center rounded-lg bg-slate-100 px-2 py-1 text-xs font-bold text-slate-700">
                                {item.qtyAvailable}
                              </span>
                            </td>

                            <td className="px-4 py-3 align-middle">
                              <div className="flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => openEditModal(item)}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-orange-200 hover:bg-orange-50 hover:text-[#b06a38]"
                                >
                                  <Edit3 className="h-3.5 w-3.5" />
                                  Edit
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget(item)}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 transition hover:bg-red-100"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

            </div>

          </section>
        </div>
      </main>


      {/* ======================================================
          ADD / EDIT MODAL
      ======================================================= */}

      {isModalOpen && (
        <InventoryModal
          editingItem={editingItem}
          form={form}
          categories={categories}
          subCategories={subCategories}
          globalItems={globalItems}
          categoriesLoading={
            categoriesLoading
          }
          subCategoriesLoading={
            subCategoriesLoading
          }
          globalItemsLoading={
            globalItemsLoading
          }
          imageUploading={
            imageUploading
          }
          saving={
            addInventory.isPending ||
            updateInventory.isPending
          }
          imageInputRef={
            imageInputRef
          }
          selectedGlobalItem={
            selectedGlobalItem
          }
          onCategoryChange={
            handleCategoryChange
          }
          onSubCategoryChange={
            handleSubCategoryChange
          }
          onFieldChange={
            updateField
          }
          onImageSelect={
            handleImageUpload
          }
          onSubmit={
            handleSubmit
          }
          onClose={
            closeModal
          }
        />
      )}


      {/* ======================================================
          DELETE MODAL
      ======================================================= */}

      {deleteTarget && (
        <DeleteModal
          item={deleteTarget}
          deleting={
            removeInventory.isPending
          }
          onCancel={() =>
            setDeleteTarget(null)
          }
          onConfirm={
            confirmDelete
          }
        />
      )}

    </div>
  );
}


// ============================================================
// EMPTY STATE
// ============================================================

function EmptyInventory({
  hasSearch,
  onAdd,
}: {
  hasSearch: boolean;
  onAdd: () => void;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 px-6 py-16 text-center">

      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        {hasSearch ? (
          <Search className="h-6 w-6 text-slate-400" />
        ) : (
          <Package className="h-6 w-6 text-slate-400" />
        )}
      </div>

      <h3 className="mt-4 text-base font-bold text-slate-800">
        {hasSearch
          ? "No inventory matches your search"
          : "Your inventory is empty"}
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
        {hasSearch
          ? "Try another search term."
          : "Add your first product offer to start building your virtual shop."}
      </p>

      {!hasSearch && (
        <button
          type="button"
          onClick={onAdd}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#d2834b] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#b06a38]"
        >
          <Plus className="h-4 w-4" />
          Add Inventory Item
        </button>
      )}

    </div>
  );
}


// ============================================================
// INVENTORY MODAL
// ============================================================

function InventoryModal({
  editingItem,
  form,
  categories,
  subCategories,
  globalItems,
  categoriesLoading,
  subCategoriesLoading,
  globalItemsLoading,
  imageUploading,
  saving,
  imageInputRef,
  selectedGlobalItem,
  onCategoryChange,
  onSubCategoryChange,
  onFieldChange,
  onImageSelect,
  onSubmit,
  onClose,
}: {
  editingItem: InventoryItem | null;
  form: InventoryForm;
  categories: Category[];
  subCategories: SubCategory[];
  globalItems: GlobalItem[];
  categoriesLoading: boolean;
  subCategoriesLoading: boolean;
  globalItemsLoading: boolean;
  imageUploading: boolean;
  saving: boolean;
  imageInputRef: React.RefObject<HTMLInputElement | null>;
  selectedGlobalItem?: GlobalItem;
  onCategoryChange: (
    value: string,
  ) => void;
  onSubCategoryChange: (
    value: string,
  ) => void;
  onFieldChange: <
    K extends keyof InventoryForm
  >(
    field: K,
    value: InventoryForm[K],
  ) => void;
  onImageSelect: (
    file?: File,
  ) => void;
  onSubmit: () => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">

      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">

        {/* HEADER */}

        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#d2834b]">
              Inventory
            </p>

            <h2 className="mt-1 text-xl font-bold text-slate-900">
              {editingItem
                ? "Edit Inventory Item"
                : "Add Inventory Item"}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Select the standardized part, then
              define your vendor-specific offer.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>

        </div>


        {/* BODY */}

        <div className="flex-1 overflow-y-auto px-6 py-6">

          <div className="space-y-7">

            {/* =================================================
                CATALOGUE
            ================================================== */}

            <section>
              <SectionTitle
                number="01"
                title={editingItem ? "Catalogue Reference" : "Select Catalogue Item"}
                text={
                  editingItem
                    ? "The catalogue hierarchy is fixed for this vendor listing."
                    : "Choose the standardized automotive part from the central catalogue."
                }
              />

              {editingItem ? (
                <div className="grid gap-4 md:grid-cols-3">
                  <ReadOnlyField
                    label="Category"
                    value={
                      editingItem.globalItem?.subCategory?.category?.name ||
                      "—"
                    }
                  />

                  <ReadOnlyField
                    label="Sub-Category"
                    value={
                      editingItem.globalItem?.subCategory?.name ||
                      "—"
                    }
                  />

                  <ReadOnlyField
                    label="Global Item"
                    value={
                      editingItem.globalItem?.name ||
                      "—"
                    }
                  />
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-3">
                  {/* CATEGORY */}

                  <SelectField
                    label="Category"
                    value={form.categoryId}
                    onChange={onCategoryChange}
                    disabled={categoriesLoading || saving}
                  >
                    <option value="">
                      Select Category
                    </option>

                    {categories.map((category) => (
                      <option
                        key={category.id}
                        value={category.id}
                      >
                        {category.name}
                      </option>
                    ))}
                  </SelectField>

                  {/* SUBCATEGORY */}

                  <SelectField
                    label="Sub-Category"
                    value={form.subCategoryId}
                    onChange={onSubCategoryChange}
                    disabled={
                      !form.categoryId ||
                      subCategoriesLoading ||
                      saving
                    }
                  >
                    <option value="">
                      {!form.categoryId
                        ? "Select Category First"
                        : subCategoriesLoading
                          ? "Loading..."
                          : "Select Sub-Category"}
                    </option>

                    {subCategories.map((subcategory) => (
                      <option
                        key={subcategory.id}
                        value={subcategory.id}
                      >
                        {subcategory.name}
                      </option>
                    ))}
                  </SelectField>

                  {/* GLOBAL ITEM */}

                  <SelectField
                    label="Global Item"
                    value={form.globalItemId}
                    onChange={(value) =>
                      onFieldChange(
                        "globalItemId",
                        value,
                      )
                    }
                    disabled={
                      !form.subCategoryId ||
                      globalItemsLoading ||
                      saving
                    }
                  >
                    <option value="">
                      {!form.subCategoryId
                        ? "Select Sub-Category First"
                        : globalItemsLoading
                          ? "Loading..."
                          : "Select Global Item"}
                    </option>

                    {globalItems.map((item) => (
                      <option
                        key={item.id}
                        value={item.id}
                      >
                        {item.name}
                      </option>
                    ))}
                  </SelectField>
                </div>
              )}

              {editingItem && (
                <div className="mt-4 flex items-start gap-3 rounded-2xl border border-amber-100 bg-amber-50/70 p-4">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <p className="text-xs leading-5 text-amber-800">
                    Category, sub-category and global item are read-only after the inventory listing is created. If the catalogue assignment is wrong, delete this listing and create a new one using the correct global item.
                  </p>
                </div>
              )}

              {!editingItem && selectedGlobalItem && (
                <div className="mt-4 rounded-2xl border border-orange-100 bg-orange-50/70 p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white ring-1 ring-orange-100">
                      <Check className="h-4 w-4 text-[#d2834b]" />
                    </div>

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#b06a38]">
                        Selected Global Item
                      </p>

                      <p className="mt-1 font-bold text-slate-900">
                        {selectedGlobalItem.name}
                      </p>

                      {selectedGlobalItem.description && (
                        <p className="mt-1 text-xs leading-5 text-slate-600">
                          {selectedGlobalItem.description}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </section>

            <div className="h-px bg-slate-100" />


            {/* =================================================
                VEHICLE APPLICATION
            ================================================== */}

            <section>

              <SectionTitle
                number="02"
                title="Vehicle Application"
                text="Tell buyers which vehicle this offer fits."
              />

              <div className="grid gap-4 md:grid-cols-2">

                <SelectField
                  label="Vehicle Make"
                  value={
                    form.make
                  }
                  onChange={(value) =>
                    onFieldChange(
                      "make",
                      value,
                    )
                  }
                  disabled={saving}
                >
                  <option value="">
                    Select Make
                  </option>

                  {CAR_MAKES.map(
                    (make) => (
                      <option
                        key={make}
                        value={make}
                      >
                        {make}
                      </option>
                    ),
                  )}
                </SelectField>


                <TextField
                  label="Vehicle Model"
                  value={
                    form.model
                  }
                  onChange={(value) =>
                    onFieldChange(
                      "model",
                      value,
                    )
                  }
                  placeholder="e.g. Corolla"
                  disabled={saving}
                  required
                />

              </div>

            </section>


            <div className="h-px bg-slate-100" />


            {/* =================================================
                OFFER DETAILS
            ================================================== */}

            <section>

              <SectionTitle
                number="03"
                title="Offer Details"
                text="Set the price and stock available for this listing."
              />

              <div className="grid gap-4 md:grid-cols-2">

                <NumberField
                  label="Price"
                  value={
                    form.price
                  }
                  onChange={(value) =>
                    onFieldChange(
                      "price",
                      value,
                    )
                  }
                  placeholder="25000"
                  disabled={saving}
                  required
                />

                <NumberField
                  label="Quantity Available"
                  value={
                    form.quantity
                  }
                  onChange={(value) =>
                    onFieldChange(
                      "quantity",
                      value,
                    )
                  }
                  placeholder="10"
                  disabled={saving}
                  required
                />

              </div>

              <div className="mt-4">
                <TextAreaField
                  label="Description"
                  value={
                    form.description
                  }
                  onChange={(value) =>
                    onFieldChange(
                      "description",
                      value,
                    )
                  }
                  placeholder="Describe this offer, condition, compatibility, brand, or other useful details..."
                  disabled={saving}
                />
              </div>

            </section>


            <div className="h-px bg-slate-100" />


            {/* =================================================
                IMAGE
            ================================================== */}

            <section>

              <SectionTitle
                number="04"
                title="Product Image"
                text="Add a clear image of the actual product you are offering."
              />

              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) =>
                  onImageSelect(
                    event.target.files?.[0],
                  )
                }
              />

              {form.image ? (
                <div className="relative overflow-hidden rounded-2xl border border-slate-200">

                  <img
                    src={form.image}
                    alt="Inventory preview"
                    className="h-56 w-full object-cover"
                  />

                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-slate-950/60 px-4 py-3 text-white backdrop-blur-sm">

                    <div className="flex items-center gap-2 text-xs font-semibold">
                      <Camera className="h-4 w-4" />
                      Product image
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        imageInputRef.current?.click()
                      }
                      disabled={
                        imageUploading ||
                        saving
                      }
                      className="rounded-lg bg-white/10 px-3 py-2 text-xs font-bold hover:bg-white/20"
                    >
                      Replace
                    </button>

                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    imageInputRef.current?.click()
                  }
                  disabled={
                    imageUploading ||
                    saving
                  }
                  className="flex min-h-40 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/50 text-slate-400 transition hover:border-[#d2834b] hover:bg-orange-50/30 hover:text-[#d2834b]"
                >
                  {imageUploading ? (
                    <Loader2 className="h-7 w-7 animate-spin" />
                  ) : (
                    <ImagePlus className="h-8 w-8" />
                  )}

                  <span className="mt-3 text-sm font-bold">
                    {imageUploading
                      ? "Uploading..."
                      : "Upload Product Image"}
                  </span>

                  <span className="mt-1 text-xs text-slate-400">
                    PNG, JPG or WEBP — max 5MB
                  </span>
                </button>
              )}

            </section>

          </div>
        </div>


        {/* FOOTER */}

        <div className="flex flex-col-reverse gap-3 border-t border-slate-200 bg-slate-50/70 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">

          <button
            type="button"
            onClick={onClose}
            disabled={
              saving ||
              imageUploading
            }
            className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onSubmit}
            disabled={
              saving ||
              imageUploading
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#d2834b] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#b06a38] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <SaveIcon />
                {editingItem
                  ? "Update Inventory"
                  : "Add Inventory"}
              </>
            )}
          </button>

        </div>
      </div>
    </div>
  );
}


// ============================================================
// DELETE MODAL
// ============================================================

function DeleteModal({
  item,
  deleting,
  onCancel,
  onConfirm,
}: {
  item: InventoryItem;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">

      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">

        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50">
          <AlertTriangle className="h-6 w-6 text-red-600" />
        </div>

        <h2 className="mt-5 text-xl font-bold text-slate-900">
          Delete inventory item?
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          This will remove your vendor listing for{" "}
          <strong className="text-slate-700">
            {item.globalItem?.name ||
              "this item"}
          </strong>
          . The master catalogue item will
          remain available.
        </p>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50"
          >
            {deleting && (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}

            Delete Item
          </button>

        </div>
      </div>
    </div>
  );
}


// ============================================================
// SECTION TITLE
// ============================================================

function SectionTitle({
  number,
  title,
  text,
}: {
  number: string;
  title: string;
  text: string;
}) {
  return (
    <div className="mb-5 flex gap-3">

      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-[10px] font-bold text-white">
        {number}
      </div>

      <div>
        <h3 className="text-sm font-bold text-slate-900">
          {title}
        </h3>

        <p className="mt-1 text-xs leading-5 text-slate-500">
          {text}
        </p>
      </div>

    </div>
  );
}


// ============================================================
// READ-ONLY FIELD
// ============================================================

function ReadOnlyField({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <div className="min-h-[50px] rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5">
        <p
          className="truncate text-sm font-semibold text-slate-700"
          title={value}
        >
          {value}
        </p>
      </div>
    </div>
  );
}


// ============================================================
// SELECT FIELD
// ============================================================

function SelectField({
  label,
  value,
  onChange,
  disabled,
  children,
}: {
  label: string;
  value: string;
  onChange: (
    value: string,
  ) => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
        <span className="ml-1 text-red-500">*</span>
      </label>

      <select
        value={value}
        onChange={(event) =>
          onChange(
            event.target.value,
          )
        }
        disabled={disabled}
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-800 outline-none transition focus:border-[#d2834b] focus:ring-4 focus:ring-orange-100 disabled:cursor-not-allowed disabled:bg-slate-50"
      >
        {children}
      </select>
    </div>
  );
}


// ============================================================
// TEXT FIELD
// ============================================================

function TextField({
  label,
  value,
  onChange,
  placeholder,
  disabled,
  required,
}: {
  label: string;
  value: string;
  onChange: (
    value: string,
  ) => void;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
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

      <input
        type="text"
        value={value}
        onChange={(event) =>
          onChange(
            event.target.value,
          )
        }
        placeholder={placeholder}
        disabled={disabled}
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#d2834b] focus:ring-4 focus:ring-orange-100 disabled:bg-slate-50"
      />
    </div>
  );
}


// ============================================================
// NUMBER FIELD
// ============================================================

function NumberField({
  label,
  value,
  onChange,
  placeholder,
  disabled,
  required,
}: {
  label: string;
  value: string;
  onChange: (
    value: string,
  ) => void;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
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

      <input
        type="number"
        min="0"
        step="0.01"
        value={value}
        onChange={(event) =>
          onChange(
            event.target.value,
          )
        }
        placeholder={placeholder}
        disabled={disabled}
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-800 outline-none transition focus:border-[#d2834b] focus:ring-4 focus:ring-orange-100 disabled:bg-slate-50"
      />
    </div>
  );
}


// ============================================================
// TEXTAREA
// ============================================================

function TextAreaField({
  label,
  value,
  onChange,
  placeholder,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (
    value: string,
  ) => void;
  placeholder?: string;
  disabled?: boolean;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <textarea
        value={value}
        onChange={(event) =>
          onChange(
            event.target.value,
          )
        }
        placeholder={placeholder}
        disabled={disabled}
        rows={4}
        className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#d2834b] focus:ring-4 focus:ring-orange-100 disabled:bg-slate-50"
      />
    </div>
  );
}


// ============================================================
// SAVE ICON
// ============================================================

function SaveIcon() {
  return (
    <Check className="h-4 w-4" />
  );
}