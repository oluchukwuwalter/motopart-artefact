"use client";

import { useRef, useState } from "react";
import {
  MapPin,
  ShieldCheck,
  Phone,
  User,
  X,
  Edit2,
  Check,
  ImagePlus,
  Loader2,
  Hash,
  Package,
  Mail,
  CalendarDays,
  Home,
  Lock,
  Save,
} from "lucide-react";

import { useVendorProfile } from "@/hooks/fetch/use-vendor-onboarding";
import {
  useUpdateVendorProfile,
  useUpdateShop,
} from "@/hooks/fetch/use-vendor-profile";
import { uploadImageToR2 } from "@/lib/r2";
import { toast } from "sonner";
import { NIGERIA_STATES_AND_LGAS } from "@/lib/constants/nigeriaData";

export default function VendorProfile() {
  const { data: profileData, isLoading } = useVendorProfile();
  const updateProfile = useUpdateVendorProfile();
  const updateShop = useUpdateShop();

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");

  const [uploadingSlot, setUploadingSlot] = useState<
    "hero" | number | null
  >(null);

  const heroInputRef = useRef<HTMLInputElement>(null);

  const galleryInputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];

  const profile = profileData?.profile ?? {};
  const userDetails = profile?.user ?? {};

  const shop = profileData?.shop ?? {
    galleryImages: ["", "", ""],
    bizPhone: "",
  };

  const inventory: any[] =
    profileData?.inventory ??
    shop?.inventory ??
    [];

  /*
   * ---------------------------------------------------------
   * NORMALISE PERSONAL PROFILE DATA
   * ---------------------------------------------------------
   *
   * The vendor profile API may expose personal fields through
   * profile.user while some older responses may expose fields
   * directly on profile.
   *
   * We therefore support both shapes.
   */

  const personal = {
    firstName:
      userDetails?.firstName ??
      profile?.firstName ??
      "",

    otherNames:
      userDetails?.otherNames ??
      profile?.otherNames ??
      "",

    lastName:
      userDetails?.lastName ??
      profile?.lastName ??
      "",

    phone:
      userDetails?.phone ??
      profile?.phone ??
      "",

    dob:
      userDetails?.dob ??
      profile?.dob ??
      "",

    homeAddress:
      userDetails?.homeAddress ??
      profile?.homeAddress ??
      "",

    state:
      userDetails?.state ??
      profile?.state ??
      "",

    lga:
      userDetails?.lga ??
      profile?.lga ??
      "",

    email:
      userDetails?.email ??
      profile?.email ??
      "",

    profileImage:
      userDetails?.profileImage ??
      profile?.profileImage ??
      "",

    emailVerified:
      userDetails?.emailVerified ??
      profile?.emailVerified ??
      false,
  };

  /*
   * ---------------------------------------------------------
   * PROFILE IMAGE
   * ---------------------------------------------------------
   */

  const handleFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "hero" | "gallery",
    index?: number,
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setUploadingSlot(type === "hero" ? "hero" : index!);

    const toastId = toast.loading("Uploading image...");

    try {
      const folder =
        type === "hero"
          ? "vendors/profile"
          : "vendors/gallery";

      const imageUrl = await uploadImageToR2(file, folder);

      const mutationOptions = {
        onSuccess: () => {
          toast.success("Image saved successfully!", {
            id: toastId,
          });

          setUploadingSlot(null);
        },

        onError: (error: any) => {
          console.error(
            "Failed to save image data:",
            error,
          );

          toast.error(
            error?.response?.data?.message ||
              "Failed to save image data.",
            {
              id: toastId,
            },
          );

          setUploadingSlot(null);
        },
      };

      if (type === "hero") {
        updateProfile.mutate(
          {
            profileImage: imageUrl,
          },
          mutationOptions,
        );
      }

      if (
        type === "gallery" &&
        index !== undefined
      ) {
        const currentGallery =
          shop?.galleryImages ?? ["", "", ""];

        const newGallery = [...currentGallery];

        newGallery[index] = imageUrl;

        updateShop.mutate(
          {
            galleryImages: newGallery,
          },
          mutationOptions,
        );
      }
    } catch (error: any) {
      console.error(
        "R2 image upload failed:",
        error,
      );

      toast.error(
        error?.message ||
          "Image upload failed.",
        {
          id: toastId,
        },
      );

      setUploadingSlot(null);
    }

    e.target.value = "";
  };

  /*
   * ---------------------------------------------------------
   * EDIT PERSONAL FIELD
   * ---------------------------------------------------------
   */

  const handleEditStart = (
    field: string,
    value: string,
  ) => {
    setEditingField(field);
    setEditValue(value || "");
  };

  const handleCancelEdit = () => {
    if (updateProfile.isPending) return;

    setEditingField(null);
    setEditValue("");
  };

  const handleSaveField = (key: string) => {
    const trimmedValue = editValue.trim();

    /*
     * Allow empty values for optional fields such as:
     * Other Names, DOB and Home Address.
     */
    const optionalFields = [
      "otherNames",
      "dob",
      "homeAddress",
    ];

    if (
      !trimmedValue &&
      !optionalFields.includes(key)
    ) {
      toast.error(
        "Please provide a value before saving.",
      );

      return;
    }

    /*
     * The backend expects DOB as an ISO/date string.
     */
    const value =
      key === "dob" && trimmedValue
        ? trimmedValue
        : trimmedValue;

    updateProfile.mutate(
      {
        [key]: value,
      },
      {
        onSuccess: () => {
          toast.success(
            "Personal profile updated successfully.",
          );

          setEditingField(null);
          setEditValue("");
        },

        onError: (error: any) => {
          console.error(
            "Profile update failed:",
            error,
          );

          toast.error(
            error?.response?.data?.message ||
              "Failed to update personal profile.",
          );
        },
      },
    );
  };

  /*
   * ---------------------------------------------------------
   * FORMAT DATE
   * ---------------------------------------------------------
   */

  const formatDate = (value: any) => {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "";
    }

    return date.toLocaleDateString(
      "en-GB",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      },
    );
  };

  const getDateInputValue = (value: any) => {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "";
    }

    const year = date.getFullYear();
    const month = String(
      date.getMonth() + 1,
    ).padStart(2, "0");
    const day = String(
      date.getDate(),
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  /*
   * ---------------------------------------------------------
   * INVENTORY
   * ---------------------------------------------------------
   */

  const groupedInventory =
    inventory.reduce(
      (
        acc: Record<string, any[]>,
        item: any,
      ) => {
        const subCatName =
          item?.globalItem?.subCategory?.name ||
          "Uncategorized";

        if (!acc[subCatName]) {
          acc[subCatName] = [];
        }

        acc[subCatName].push(item);

        return acc;
      },
      {},
    );

  /*
   * ---------------------------------------------------------
   * PERSONAL PROFILE FIELDS
   * ---------------------------------------------------------
   */

  const profileFields = [
    {
      key: "firstName",
      label: "First Name",
      value: personal.firstName,
      icon: User,
      type: "text",
      required: true,
    },

    {
      key: "otherNames",
      label: "Other Names",
      value: personal.otherNames,
      icon: User,
      type: "text",
      required: false,
    },

    {
      key: "lastName",
      label: "Last Name",
      value: personal.lastName,
      icon: User,
      type: "text",
      required: true,
    },

    {
      key: "phone",
      label: "Phone Number",
      value: personal.phone,
      icon: Phone,
      type: "tel",
      required: true,
    },

    {
      key: "dob",
      label: "Date of Birth",
      value: personal.dob,
      icon: CalendarDays,
      type: "date",
      required: false,
    },

    {
      key: "homeAddress",
      label: "Home Address",
      value: personal.homeAddress,
      icon: Home,
      type: "textarea",
      required: false,
    },

    {
      key: "state",
      label: "State",
      value: personal.state,
      icon: MapPin,
      type: "state",
      required: true,
    },

    {
      key: "lga",
      label: "LGA",
      value: personal.lga,
      icon: MapPin,
      type: "lga",
      required: true,
    },
  ];

  /*
   * ---------------------------------------------------------
   * LOADING
   * ---------------------------------------------------------
   */

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 pb-24">
        <div className="h-48 bg-white animate-pulse" />

        <main className="max-w-6xl mx-auto px-6 -mt-20 relative">
          <div className="grid lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xl p-8 animate-pulse">
                <div className="w-32 h-32 mx-auto rounded-full bg-slate-200" />

                <div className="mt-8 space-y-4">
                  <div className="h-5 bg-slate-200 rounded" />
                  <div className="h-5 bg-slate-200 rounded" />
                  <div className="h-5 bg-slate-200 rounded" />
                  <div className="h-5 bg-slate-200 rounded" />
                </div>
              </div>
            </div>

            <div className="lg:col-span-8">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 animate-pulse">
                <div className="h-8 bg-slate-200 rounded w-1/2 mb-8" />

                <div className="grid md:grid-cols-2 gap-5">
                  {[1, 2, 3, 4, 5, 6].map(
                    (item) => (
                      <div
                        key={item}
                        className="h-16 bg-slate-100 rounded-xl"
                      />
                    ),
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  /*
   * ---------------------------------------------------------
   * RENDER
   * ---------------------------------------------------------
   */

  return (
    <div className="min-h-screen -mt-8 bg-slate-50 pb-24 font-sans text-slate-900 relative">
      {/* Profile image input */}
      <input
        type="file"
        accept="image/*"
        ref={heroInputRef}
        className="hidden"
        onChange={(e) =>
          handleFileChange(e, "hero")
        }
      />

      {/* Gallery inputs */}
      {[0, 1, 2].map((i) => (
        <input
          key={i}
          type="file"
          accept="image/*"
          ref={galleryInputRefs[i]}
          className="hidden"
          onChange={(e) =>
            handleFileChange(
              e,
              "gallery",
              i,
            )
          }
        />
      ))}

      {/* Full image viewer */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-[100] bg-slate-950/95 flex items-center justify-center p-4 cursor-pointer"
          onClick={() =>
            setSelectedImage(null)
          }
        >
          <button
            type="button"
            className="absolute top-6 right-6 text-white"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedImage(null);
            }}
          >
            <X className="w-8 h-8" />
          </button>

          <img
            src={selectedImage}
            className="max-h-full max-w-full object-contain rounded-lg"
            alt="Full view"
          />
        </div>
      )}

      {/* Cover */}
      <div
        className="h-48 border-b border-slate-200 bg-white"
        style={{
          backgroundImage:
            "url('/bgimage.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />

      <main className="max-w-6xl mx-auto px-6 -mt-32 relative z-0">
        <div className="grid lg:grid-cols-12 gap-8">
          {/* =================================================
              LEFT COLUMN
          ================================================== */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28 self-start z-10">
            <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200 shadow-xl">
              {/* Profile image */}
              <div className="relative w-32 h-32 mx-auto -mt-20 mb-6 ring-4 ring-white rounded-full bg-slate-100 shadow-lg group">
                <div className="w-full h-full rounded-full overflow-hidden">
                  {personal.profileImage ? (
                    <img
                      src={
                        personal.profileImage
                      }
                      className="w-full h-full object-cover cursor-pointer transition-transform duration-300 group-hover:scale-105"
                      onClick={() =>
                        setSelectedImage(
                          personal.profileImage,
                        )
                      }
                      alt="Vendor profile"
                    />
                  ) : (
                    <User className="w-full h-full p-6 text-slate-400" />
                  )}
                </div>

                {uploadingSlot === "hero" ? (
                  <div className="absolute top-0 right-0 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md ring-1 ring-slate-100">
                    <Loader2 className="w-4 h-4 animate-spin text-[#d2834b]" />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      heroInputRef.current?.click()
                    }
                    className="absolute top-0 right-0 w-8 h-8 bg-black hover:bg-[#b06a38] text-white rounded-full flex items-center justify-center shadow-lg transition-colors z-20"
                    title="Change profile photo"
                  >
                    <ImagePlus className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Profile title */}
              <div className="text-center mb-7">
                <h2 className="text-lg font-extrabold text-slate-900">
                  {[
                    personal.firstName,
                    personal.otherNames,
                    personal.lastName,
                  ]
                    .filter(Boolean)
                    .join(" ") ||
                    "Vendor Profile"}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {personal.email ||
                    "Vendor account"}
                </p>

                <div className="mt-3 flex items-center justify-center gap-2">
                  {personal.emailVerified ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Email Verified
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-700">
                      Email Not Verified
                    </span>
                  )}
                </div>
              </div>

              {/* =================================================
                  PERSONAL PROFILE
              ================================================== */}

              <div>
                <div className="flex items-center justify-between mb-4 px-1">
                  <div>
                    <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-slate-400">
                      Personal Profile
                    </h3>

                    <p className="mt-1 text-[11px] text-slate-400">
                      Keep your personal information up to date.
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-slate-100 rounded-xl shadow-sm divide-y divide-slate-50 overflow-hidden">
                  {profileFields.map(
                    (field) => {
                      const Icon = field.icon;

                      const isEditing =
                        editingField ===
                        field.key;

                      let displayValue =
                        field.value;

                      if (
                        field.key ===
                        "dob"
                      ) {
                        displayValue =
                          formatDate(
                            field.value,
                          );
                      }

                      return (
                        <div
                          key={field.key}
                          className="group p-3.5 hover:bg-slate-50 transition-colors"
                        >
                          {isEditing ? (
                            <div className="space-y-3">
                              <div className="flex items-center gap-2">
                                <Icon className="w-3.5 h-3.5 text-[#d2834b]" />

                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#d2834b]">
                                  {
                                    field.label
                                  }

                                  {field.required && (
                                    <span className="ml-1">
                                      *
                                    </span>
                                  )}
                                </span>
                              </div>

                              {/* State */}
                              {field.type ===
                                "state" && (
                                <select
                                  value={
                                    editValue
                                  }
                                  onChange={(
                                    e,
                                  ) =>
                                    setEditValue(
                                      e.target
                                        .value,
                                    )
                                  }
                                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 outline-none focus:border-[#d2834b] focus:ring-2 focus:ring-[#d2834b]/10"
                                >
                                  <option value="">
                                    Select State
                                  </option>

                                  {Object.keys(
                                    NIGERIA_STATES_AND_LGAS,
                                  ).map(
                                    (
                                      state,
                                    ) => (
                                      <option
                                        key={
                                          state
                                        }
                                        value={
                                          state
                                        }
                                      >
                                        {
                                          state
                                        }
                                      </option>
                                    ),
                                  )}
                                </select>
                              )}

                              {/* LGA */}
                              {field.type ===
                                "lga" && (
                                <select
                                  value={
                                    editValue
                                  }
                                  disabled={
                                    !personal.state
                                  }
                                  onChange={(
                                    e,
                                  ) =>
                                    setEditValue(
                                      e.target
                                        .value,
                                    )
                                  }
                                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 outline-none focus:border-[#d2834b] focus:ring-2 focus:ring-[#d2834b]/10 disabled:opacity-50"
                                >
                                  <option value="">
                                    {personal.state
                                      ? "Select LGA"
                                      : "Select State first"}
                                  </option>

                                  {personal.state &&
                                    NIGERIA_STATES_AND_LGAS[
                                      personal.state as keyof typeof NIGERIA_STATES_AND_LGAS
                                    ]?.map(
                                      (
                                        lga,
                                      ) => (
                                        <option
                                          key={
                                            lga
                                          }
                                          value={
                                            lga
                                          }
                                        >
                                          {
                                            lga
                                          }
                                        </option>
                                      ),
                                    )}
                                </select>
                              )}

                              {/* DOB */}
                              {field.type ===
                                "date" && (
                                <input
                                  type="date"
                                  value={getDateInputValue(
                                    editValue,
                                  )}
                                  onChange={(
                                    e,
                                  ) =>
                                    setEditValue(
                                      e.target
                                        .value,
                                    )
                                  }
                                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 outline-none focus:border-[#d2834b] focus:ring-2 focus:ring-[#d2834b]/10"
                                />
                              )}

                              {/* Home address */}
                              {field.type ===
                                "textarea" && (
                                <textarea
                                  value={
                                    editValue
                                  }
                                  onChange={(
                                    e,
                                  ) =>
                                    setEditValue(
                                      e.target
                                        .value,
                                    )
                                  }
                                  rows={3}
                                  placeholder="Enter your home address..."
                                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 outline-none resize-none focus:border-[#d2834b] focus:ring-2 focus:ring-[#d2834b]/10"
                                  autoFocus
                                />
                              )}

                              {/* Text / phone */}
                              {[
                                "text",
                                "tel",
                              ].includes(
                                field.type,
                              ) && (
                                <input
                                  type={
                                    field.type
                                  }
                                  value={
                                    editValue
                                  }
                                  onChange={(
                                    e,
                                  ) =>
                                    setEditValue(
                                      e.target
                                        .value,
                                    )
                                  }
                                  onKeyDown={(
                                    e,
                                  ) => {
                                    if (
                                      e.key ===
                                      "Enter"
                                    ) {
                                      handleSaveField(
                                        field.key,
                                      );
                                    }
                                  }}
                                  placeholder={`Enter ${field.label.toLowerCase()}...`}
                                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 outline-none focus:border-[#d2834b] focus:ring-2 focus:ring-[#d2834b]/10"
                                  autoFocus
                                />
                              )}

                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleSaveField(
                                      field.key,
                                    )
                                  }
                                  disabled={
                                    updateProfile.isPending
                                  }
                                  className="flex-1 flex items-center justify-center gap-1.5 bg-[#d2834b] text-white hover:bg-[#b06a38] px-3 py-2.5 rounded-lg text-xs font-bold transition-colors disabled:opacity-50"
                                >
                                  {updateProfile.isPending ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  ) : (
                                    <Save className="w-3.5 h-3.5" />
                                  )}

                                  Save
                                </button>

                                <button
                                  type="button"
                                  onClick={
                                    handleCancelEdit
                                  }
                                  disabled={
                                    updateProfile.isPending
                                  }
                                  className="flex-1 flex items-center justify-center gap-1.5 bg-slate-100 text-slate-600 hover:bg-slate-200 px-3 py-2.5 rounded-lg text-xs font-bold transition-colors disabled:opacity-50"
                                >
                                  <X className="w-3.5 h-3.5" />
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-start gap-3">
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-400 group-hover:bg-white">
                                <Icon className="w-4 h-4" />
                              </div>

                              <div className="min-w-0 flex-1">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                  {
                                    field.label
                                  }
                                </p>

                                {displayValue ? (
                                  <p className="mt-1 text-sm font-semibold text-slate-800 break-words">
                                    {
                                      displayValue
                                    }
                                  </p>
                                ) : (
                                  <span className="mt-1 inline-flex text-[9px] font-bold uppercase tracking-wider text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                                    {field.required
                                      ? "Required"
                                      : "Not provided"}
                                  </span>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={() =>
                                  handleEditStart(
                                    field.key,
                                    field.value
                                      ? field.key ===
                                        "dob"
                                        ? getDateInputValue(
                                            field.value,
                                          )
                                        : String(
                                            field.value,
                                          )
                                      : "",
                                  )
                                }
                                className="mt-1 shrink-0 text-slate-400 hover:text-[#d2834b] transition-colors"
                                title={`Edit ${field.label}`}
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    },
                  )}
                </div>
              </div>

              {/* Email */}
              <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200">
                    <Lock className="w-4 h-4 text-slate-400" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                      Email Address
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-700 break-all">
                      {personal.email ||
                        "Not available"}
                    </p>

                    <p className="mt-1 text-[10px] text-slate-400">
                      Email changes are managed through Account Settings.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* =================================================
              RIGHT COLUMN
          ================================================== */}

          <section className="lg:col-span-8 space-y-6">
            {/* =================================================
                SHOP SUMMARY
            ================================================== */}

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 border-b border-slate-100 pb-6">
                <div>
                  <h1 className="text-2xl font-bold flex items-center gap-2 text-slate-900">
                    {shop?.businessName ||
                      "Your Shop Name"}

                    {profile?.verified && (
                      <ShieldCheck className="w-5 h-5 text-green-500" />
                    )}
                  </h1>

                  <div className="flex items-center gap-1 text-sm text-slate-600 font-medium bg-orange-50 w-max px-3 py-1 rounded-full border border-orange-100 mt-2">
                    <MapPin className="w-4 h-4 text-[#d2834b]" />

                    <span>
                      {shop?.market?.name ||
                        "No Market Selected"}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 bg-slate-50 p-3 rounded-lg border border-slate-100 w-full sm:w-auto">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Hash className="w-4 text-slate-400" />
                    Lane:{" "}
                    {shop?.lane?.name ||
                      "Add Lane"}
                    , No:{" "}
                    {shop?.shopNumber ||
                      "N/A"}
                  </div>

                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Phone className="w-4 text-slate-400" />
                    {shop?.bizPhone ||
                      "Add Phone"}
                  </div>

                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Mail className="w-4 h-4 text-slate-400" />

                    {shop?.bizEmail ||
                      "Add Email"}
                  </div>
                </div>
              </div>

              {/* Shop gallery */}
              <h2 className="text-xs font-bold uppercase tracking-widest text-[#d2834b] mb-4">
                Shop Gallery
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[0, 1, 2].map(
                  (i) => (
                    <div
                      key={i}
                      className="h-40 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center relative group bg-slate-50 overflow-hidden"
                    >
                      {uploadingSlot ===
                      i ? (
                        <div className="absolute inset-0 bg-slate-100/80 flex items-center justify-center z-10">
                          <Loader2 className="w-8 h-8 animate-spin text-[#d2834b]" />
                        </div>
                      ) : shop?.galleryImages?.[
                          i
                        ] ? (
                        <>
                          <img
                            src={
                              shop
                                .galleryImages[
                                i
                              ]
                            }
                            className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform duration-300"
                            onClick={() =>
                              setSelectedImage(
                                shop
                                  .galleryImages[
                                  i
                                ],
                              )
                            }
                            alt={`Shop gallery ${i + 1}`}
                          />

                          <button
                            type="button"
                            onClick={() =>
                              galleryInputRefs[
                                i
                              ].current?.click()
                            }
                            className="absolute inset-0 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 bg-black/20 transition-opacity"
                          >
                            <Edit2 className="w-6 h-6" />
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            galleryInputRefs[
                              i
                            ].current?.click()
                          }
                          className="text-slate-400 flex flex-col items-center hover:text-[#d2834b] transition-colors"
                        >
                          <ImagePlus className="w-6 h-6 mb-2" />

                          <span className="text-[10px] font-medium uppercase tracking-wider">
                            Add Image
                          </span>
                        </button>
                      )}
                    </div>
                  ),
                )}
              </div>
            </div>

            {/* =================================================
                BUSINESS INFORMATION
            ================================================== */}

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
                <StoreIcon />

                <div>
                  <h2 className="text-lg font-bold text-slate-800">
                    Business Information
                  </h2>

                  <p className="text-xs text-slate-500 mt-1">
                    Your business information is managed separately from your personal profile.
                  </p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                <ReadOnlyBusinessField
                  label="Business Name"
                  value={
                    shop?.businessName
                  }
                  required
                />

                <ReadOnlyBusinessField
                  label="Shop Number"
                  value={
                    shop?.shopNumber
                  }
                  required
                />

                <ReadOnlyBusinessField
                  label="Business Registration Number"
                  value={
                    shop?.bizRegNum
                  }
                />

                <ReadOnlyBusinessField
                  label="Business Phone"
                  value={
                    shop?.bizPhone
                  }
                  required
                />

                <ReadOnlyBusinessField
                  label="Business Email"
                  value={
                    shop?.bizEmail
                  }
                />

                <ReadOnlyBusinessField
                  label="Preferred Contact"
                  value={
                    shop?.preferredContact
                  }
                />
              </div>

              <div className="mt-6 pt-5 border-t border-slate-100">
                <p className="text-xs text-slate-400">
                  Business information can be edited from{" "}
                  <span className="font-bold text-slate-600">
                    Market &amp; Shop
                  </span>
                  .
                </p>
              </div>
            </div>

            {/* =================================================
                INVENTORY
            ================================================== */}

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-2 mb-6 border-b border-slate-100 pb-4">
                <Package className="w-5 h-5 text-[#d2834b]" />

                <h2 className="text-lg font-bold text-slate-800">
                  Shop Inventory
                </h2>
              </div>

              {inventory.length === 0 ? (
                <div className="text-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  <Package className="w-8 h-8 text-slate-300 mx-auto mb-3" />

                  <p className="text-sm text-slate-500 font-medium">
                    No items in inventory yet.
                  </p>
                </div>
              ) : (
                <div className="space-y-8">
                  {Object.entries(
                    groupedInventory,
                  ).map(
                    ([
                      subCategory,
                      items,
                    ]) => (
                      <div
                        key={
                          subCategory
                        }
                        className="space-y-3"
                      >
                        <h3 className="text-sm font-bold uppercase tracking-widest text-slate-500 bg-slate-100 inline-block px-3 py-1 rounded-md">
                          {
                            subCategory
                          }
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                          {(
                            items as any[]
                          ).map(
                            (
                              item: any,
                              idx: number,
                            ) => (
                              <div
                                key={
                                  item.id ||
                                  idx
                                }
                                className="border border-slate-200 rounded-xl p-4 flex gap-3 items-center hover:border-[#d2834b] transition-colors bg-white shadow-sm"
                              >
                                <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center shrink-0 overflow-hidden">
                                  {item.image ? (
                                    <img
                                      src={
                                        item.image
                                      }
                                      alt={
                                        item.name ||
                                        "Inventory item"
                                      }
                                      className="w-full h-full object-cover rounded-lg"
                                    />
                                  ) : (
                                    <Package className="w-5 h-5 text-slate-400" />
                                  )}
                                </div>

                                <div className="overflow-hidden">
                                  <p
                                    className="text-sm font-bold text-slate-800 truncate"
                                    title={
                                      item
                                        .globalItem
                                        ?.name ||
                                      "Unnamed Item"
                                    }
                                  >
                                    {item
                                      .globalItem
                                      ?.name ||
                                      "Unnamed Item"}
                                  </p>

                                  {item.price && (
                                    <p className="text-xs font-semibold text-[#d2834b] mt-1">
                                      ₦
                                      {Number(
                                        item.price,
                                      ).toLocaleString()}
                                    </p>
                                  )}
                                </div>
                              </div>
                            ),
                          )}
                        </div>
                      </div>
                    ),
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

/*
 * ===========================================================
 * SMALL PRESENTATIONAL COMPONENTS
 * ===========================================================
 */

function StoreIcon() {
  return (
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50">
      <Package className="w-5 h-5 text-[#d2834b]" />
    </div>
  );
}

function ReadOnlyBusinessField({
  label,
  value,
  required = false,
}: {
  label: string;
  value?: string | null;
  required?: boolean;
}) {
  return (
    <div>
      <label className="block text-xs font-bold text-slate-700 mb-2">
        {label}

        {required && (
          <span className="text-red-500 ml-1">
            *
          </span>
        )}
      </label>

      <div className="min-h-[44px] flex items-center rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-medium text-slate-700">
        {value || (
          <span className="text-slate-400">
            Not provided
          </span>
        )}
      </div>
    </div>
  );
}