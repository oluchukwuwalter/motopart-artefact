"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  CheckCircle2,
  Loader2,
  Save,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/context/auth-context";
import { apiClient } from "@/lib/auth/api-client";

interface CustomerProfile {
  id: string;
  firstName: string | null;
  otherNames: string | null;
  lastName: string | null;
  email: string;
  phone: string | null;
  dob: string | null;
  homeAddress: string | null;
  state: string | null;
  lga: string | null;
  profileImage: string | null;
  role: string;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

interface ProfileForm {
  firstName: string;
  otherNames: string;
  lastName: string;
  phone: string;
  dob: string;
  homeAddress: string;
  state: string;
  lga: string;
  profileImage: string;
}

interface UploadResponse {
  uploadUrl: string;
  objectKey: string;
  publicUrl: string;
  expiresIn?: number;
}

const NIGERIAN_STATES = [
  "Abia",
  "Adamawa",
  "Akwa Ibom",
  "Anambra",
  "Bauchi",
  "Bayelsa",
  "Benue",
  "Borno",
  "Cross River",
  "Delta",
  "Ebonyi",
  "Edo",
  "Ekiti",
  "Enugu",
  "Gombe",
  "Imo",
  "Jigawa",
  "Kaduna",
  "Kano",
  "Katsina",
  "Kebbi",
  "Kogi",
  "Kwara",
  "Lagos",
  "Nasarawa",
  "Niger",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
  "Plateau",
  "Rivers",
  "Sokoto",
  "Taraba",
  "Yobe",
  "Zamfara",
  "Federal Capital Territory",
];

function toDateInputValue(value: string | null) {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toISOString().slice(0, 10);
}

function getInitials(
  firstName?: string | null,
  lastName?: string | null,
) {
  const first = firstName?.trim().charAt(0) || "";
  const last = lastName?.trim().charAt(0) || "";

  return `${first}${last}`.toUpperCase() || "U";
}

export default function ProfilePage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [profile, setProfile] =
    useState<CustomerProfile | null>(null);

  const [form, setForm] = useState<ProfileForm>({
    firstName: "",
    otherNames: "",
    lastName: "",
    phone: "",
    dob: "",
    homeAddress: "",
    state: "",
    lga: "",
    profileImage: "",
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [selectedImage, setSelectedImage] =
    useState<File | null>(null);

  const [imagePreview, setImagePreview] =
    useState<string>("");

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (!isAuthenticated) {
      router.replace(
        `/signin?returnTo=${encodeURIComponent("/profile")}`,
      );
    }
  }, [authLoading, isAuthenticated, router]);

  const loadProfile = async () => {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const response =
        await apiClient.get<CustomerProfile>(
          "/auth/profile",
        );

      const data = response.data;

      setProfile(data);

      setForm({
        firstName: data.firstName || "",
        otherNames: data.otherNames || "",
        lastName: data.lastName || "",
        phone: data.phone || "",
        dob: toDateInputValue(data.dob),
        homeAddress: data.homeAddress || "",
        state: data.state || "",
        lga: data.lga || "",
        profileImage: data.profileImage || "",
      });

      setImagePreview(data.profileImage || "");
    } catch (error: any) {
      console.error(
        "Unable to load customer profile:",
        error,
      );

      const message =
        error?.response?.data?.message ||
        "Unable to load your profile.";

      setErrorMessage(
        Array.isArray(message)
          ? message.join(", ")
          : message,
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading || !isAuthenticated) {
      return;
    }

    loadProfile();
  }, [authLoading, isAuthenticated]);

  const displayName = useMemo(() => {
    const parts = [
      form.firstName,
      form.otherNames,
      form.lastName,
    ].filter(Boolean);

    return parts.join(" ") || "Customer";
  }, [
    form.firstName,
    form.otherNames,
    form.lastName,
  ]);

  const handleChange = (
    field: keyof ProfileForm,
    value: string,
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleImageSelect = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error(
        "Profile image must be smaller than 5MB.",
      );
      event.target.value = "";
      return;
    }

    if (imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const removeSelectedImage = () => {
    if (imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setSelectedImage(null);
    setImagePreview(form.profileImage || "");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const uploadProfileImage = async (
    file: File,
  ): Promise<string> => {
    const response =
  await apiClient.post<UploadResponse>(
    "/storage/upload-url",
    {
      fileName: file.name,
      contentType: file.type,
    },
  );

    const {
      uploadUrl,
      publicUrl,
    } = response.data;

    const storageResponse = await fetch(
      uploadUrl,
      {
        method: "PUT",
        headers: {
          "Content-Type": file.type,
        },
        body: file,
      },
    );

    if (!storageResponse.ok) {
      throw new Error(
        "The profile image could not be uploaded.",
      );
    }

    return publicUrl;
  };

  const validateForm = () => {
    if (!form.firstName.trim()) {
      return "First name is required.";
    }

    if (!form.lastName.trim()) {
      return "Last name is required.";
    }

    if (form.phone.trim()) {
      const phone = form.phone.trim();

      if (!/^[0-9+()\-.\s]{7,20}$/.test(phone)) {
        return "Please enter a valid phone number.";
      }
    }

    if (form.dob) {
      const dob = new Date(form.dob);

      if (Number.isNaN(dob.getTime())) {
        return "Please enter a valid date of birth.";
      }

      if (dob > new Date()) {
        return "Date of birth cannot be in the future.";
      }
    }

    return null;
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    setErrorMessage("");

    const validationError = validateForm();

    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    try {
      setIsSaving(true);

      let profileImage = form.profileImage;

      /*
       * Upload a newly selected image first.
       */
      if (selectedImage) {
        setIsUploadingImage(true);

        profileImage =
          await uploadProfileImage(selectedImage);

        setIsUploadingImage(false);
      }

      const response =
        await apiClient.patch<CustomerProfile>(
          "/auth/profile",
          {
            firstName:
              form.firstName.trim(),

            otherNames:
              form.otherNames.trim() || null,

            lastName:
              form.lastName.trim(),

            phone:
              form.phone.trim() || null,

            dob:
              form.dob || null,

            homeAddress:
              form.homeAddress.trim() || null,

            state:
              form.state.trim() || null,

            lga:
              form.lga.trim() || null,

            profileImage:
              profileImage || null,
          },
        );

      const updatedProfile = response.data;

      setProfile(updatedProfile);

      setForm({
        firstName:
          updatedProfile.firstName || "",

        otherNames:
          updatedProfile.otherNames || "",

        lastName:
          updatedProfile.lastName || "",

        phone:
          updatedProfile.phone || "",

        dob:
          toDateInputValue(
            updatedProfile.dob,
          ),

        homeAddress:
          updatedProfile.homeAddress || "",

        state:
          updatedProfile.state || "",

        lga:
          updatedProfile.lga || "",

        profileImage:
          updatedProfile.profileImage || "",
      });

      if (imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }

      setImagePreview(
        updatedProfile.profileImage || "",
      );

      setSelectedImage(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      toast.success(
        "Your profile has been updated successfully.",
      );
    } catch (error: any) {
      console.error(
        "Profile update failed:",
        error,
      );

      setIsUploadingImage(false);

      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Unable to update your profile.";

      setErrorMessage(
        Array.isArray(message)
          ? message.join(", ")
          : message,
      );
    } finally {
      setIsUploadingImage(false);
      setIsSaving(false);
    }
  };

  if (
    authLoading ||
    !isAuthenticated ||
    isLoading
  ) {
    return (
      <main className="flex min-h-[calc(100vh-68px)] items-center justify-center bg-[#f5f7fa]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-7 w-7 animate-spin text-[#d2834b]" />
          <p className="text-sm font-medium text-slate-500">
            Loading your profile...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="space-y-6">
      {/* =====================================================
          PAGE HEADER
      ===================================================== */}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-gradient-to-r from-white to-orange-50/60 px-5 py-6 sm:px-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#fff1e7] text-[#b96d38]">
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Profile"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserRound className="h-7 w-7" />
                )}
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#b96d38]">
                  Customer Profile
                </p>

                <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
                  {displayName}
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                  Manage your personal information and
                  customer details.
                </p>
              </div>
            </div>

            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              {profile?.emailVerified
                ? "Email Verified"
                : "Email Not Verified"}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          ERROR
      ===================================================== */}

      {errorMessage && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <X className="mt-0.5 h-4 w-4 shrink-0" />

          <div className="flex-1">
            <p className="font-semibold">
              Unable to save profile
            </p>

            <p className="mt-0.5">
              {errorMessage}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setErrorMessage("")}
            className="rounded-md p-1 hover:bg-red-100"
            aria-label="Dismiss error"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* =====================================================
          PROFILE FORM
      ===================================================== */}

      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        {/* ===================================================
            PROFILE PHOTO
        =================================================== */}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6">
            <h2 className="text-lg font-extrabold text-slate-900">
              Profile Photo
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Use a clear photo to personalize your
              customer profile.
            </p>
          </div>

          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Customer profile"
                  className="h-full w-full object-cover"
                />
              ) : (
                <UserRound className="h-10 w-10 text-slate-300" />
              )}
            </div>

            <div className="space-y-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageSelect}
                className="hidden"
              />

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() =>
                    fileInputRef.current?.click()
                  }
                  disabled={isSaving}
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Camera className="h-4 w-4" />
                  {selectedImage
                    ? "Change Photo"
                    : "Choose Photo"}
                </button>

                {selectedImage && (
                  <button
                    type="button"
                    onClick={removeSelectedImage}
                    disabled={isSaving}
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 text-sm font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                  >
                    <X className="h-4 w-4" />
                    Remove
                  </button>
                )}
              </div>

              <p className="text-xs text-slate-400">
                JPG, PNG or WebP. Maximum size: 5MB.
              </p>

              {selectedImage && (
                <p className="text-xs font-semibold text-[#b96d38]">
                  {selectedImage.name} selected
                </p>
              )}
            </div>
          </div>
        </section>

        {/* ===================================================
            PERSONAL INFORMATION
        =================================================== */}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6">
            <h2 className="text-lg font-extrabold text-slate-900">
              Personal Information
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Keep your personal details up to date.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <FormField
              label="First Name"
              value={form.firstName}
              onChange={(value) =>
                handleChange(
                  "firstName",
                  value,
                )
              }
              required
            />

            <FormField
              label="Other Names"
              value={form.otherNames}
              onChange={(value) =>
                handleChange(
                  "otherNames",
                  value,
                )
              }
            />

            <FormField
              label="Last Name"
              value={form.lastName}
              onChange={(value) =>
                handleChange(
                  "lastName",
                  value,
                )
              }
              required
            />

            <FormField
              label="Phone Number"
              value={form.phone}
              onChange={(value) =>
                handleChange(
                  "phone",
                  value,
                )
              }
              placeholder="+234..."
            />

            <FormField
              label="Date of Birth"
              type="date"
              value={form.dob}
              onChange={(value) =>
                handleChange(
                  "dob",
                  value,
                )
              }
            />

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Email Address
              </label>

              <div className="flex min-h-11 items-center rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-500">
                {profile?.email || "Not available"}
              </div>

              <p className="mt-1.5 text-xs text-slate-400">
                Email changes are managed through Account
                Settings.
              </p>
            </div>
          </div>
        </section>

        {/* ===================================================
            ADDRESS
        =================================================== */}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6">
            <h2 className="text-lg font-extrabold text-slate-900">
              Address Information
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Provide your current contact and location
              information.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Home Address
              </label>

              <textarea
                value={form.homeAddress}
                onChange={(event) =>
                  handleChange(
                    "homeAddress",
                    event.target.value,
                  )
                }
                rows={4}
                placeholder="Enter your home address"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#d2834b] focus:ring-2 focus:ring-[#d2834b]/10"
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  State
                </label>

                <select
                  value={form.state}
                  onChange={(event) =>
                    handleChange(
                      "state",
                      event.target.value,
                    )
                  }
                  className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-[#d2834b] focus:ring-2 focus:ring-[#d2834b]/10"
                >
                  <option value="">
                    Select state
                  </option>

                  {NIGERIAN_STATES.map(
                    (state) => (
                      <option
                        key={state}
                        value={state}
                      >
                        {state}
                      </option>
                    ),
                  )}
                </select>
              </div>

              <FormField
                label="LGA"
                value={form.lga}
                onChange={(value) =>
                  handleChange(
                    "lga",
                    value,
                  )
                }
                placeholder="Enter your LGA"
              />
            </div>
          </div>
        </section>

        {/* ===================================================
            SAVE BAR
        =================================================== */}

        <section className="sticky bottom-4 z-20 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-lg backdrop-blur sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-bold text-slate-800">
                Profile information
              </p>

              <p className="text-xs text-slate-500">
                Changes are saved to your MotoPartNG
                customer account.
              </p>
            </div>

            <button
              type="submit"
              disabled={
                isSaving ||
                isUploadingImage
              }
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#172033] px-5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#24304a] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {isUploadingImage
                    ? "Uploading Photo..."
                    : "Saving..."}
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </section>
      </form>
    </main>
  );
}

interface FormFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
}

function FormField({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  required = false,
}: FormFieldProps) {
  return (
    <div>
      <label className="mb-2 block text-sm font-bold text-slate-700">
        {label}

        {required && (
          <span className="ml-1 text-red-500">
            *
          </span>
        )}
      </label>

      <input
        type={type}
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        placeholder={placeholder}
        required={required}
        className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#d2834b] focus:ring-2 focus:ring-[#d2834b]/10"
      />
    </div>
  );
}