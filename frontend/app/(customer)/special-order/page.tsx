"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Car,
  CheckCircle2,
  ImagePlus,
  Loader2,
  PackageSearch,
  Send,
  X,
} from "lucide-react";

import { specialOrderApiClient } from "@/lib/api/special-order-client";
import { useAuth } from "@/context/auth-context";

interface SpecialOrderForm {
  partName: string;
  partNumber: string;
  partDescription: string;
  quantity: number;
  vehicleName: string;
  vehicleMake: string;
  vehicleModel: string;
  vehicleYear: number;
  chassisNumber: string;
  faultDescription: string;
  additionalInformation: string;
}

interface UploadResponse {
  uploadUrl: string;
  objectKey: string;
  publicUrl: string;
  expiresIn: number;
}

interface SpecialOrderResponse {
  id: string;
  referenceNumber: string;
  status: string;
}

interface StoredImage {
  name: string;
  type: string;
  size: number;
  blob: Blob;
}

const DRAFT_KEY = "motopartng_special_order_draft";

const AUTO_SUBMIT_DRAFT_KEY =
  "motopartng_special_order_auto_submit";

const DRAFT_IMAGE_DB =
  "motopartng_special_order_draft_db";

const DRAFT_IMAGE_STORE = "image";

const createEmptyForm = (): SpecialOrderForm => ({
  partName: "",
  partNumber: "",
  partDescription: "",
  quantity: 1,
  vehicleName: "",
  vehicleMake: "",
  vehicleModel: "",
  vehicleYear: new Date().getFullYear(),
  chassisNumber: "",
  faultDescription: "",
  additionalInformation: "",
});

/* =========================================================
   INDEXEDDB — DRAFT IMAGE STORAGE
   ========================================================= */

function openDraftImageDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(
        new Error(
          "IndexedDB is not available in this browser.",
        ),
      );
      return;
    }

    const request = indexedDB.open(
      DRAFT_IMAGE_DB,
      1,
    );

    request.onupgradeneeded = () => {
      const db = request.result;

      if (
        !db.objectStoreNames.contains(
          DRAFT_IMAGE_STORE,
        )
      ) {
        db.createObjectStore(
          DRAFT_IMAGE_STORE,
        );
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(
        request.error ||
          new Error(
            "Unable to open draft image storage.",
          ),
      );
    };
  });
}

async function saveDraftImage(
  file: File,
): Promise<void> {
  const db = await openDraftImageDb();

  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(
      DRAFT_IMAGE_STORE,
      "readwrite",
    );

    transaction
      .objectStore(DRAFT_IMAGE_STORE)
      .put(
        {
          name: file.name,
          type: file.type,
          size: file.size,
          blob: file,
        } satisfies StoredImage,
        "selected",
      );

    transaction.oncomplete = () => {
      resolve();
    };

    transaction.onerror = () => {
      reject(
        transaction.error ||
          new Error(
            "Unable to save the selected image.",
          ),
      );
    };
  });

  db.close();
}

async function loadDraftImage(): Promise<File | null> {
  const db = await openDraftImageDb();

  const stored = await new Promise<
    StoredImage | undefined
  >((resolve, reject) => {
    const transaction = db.transaction(
      DRAFT_IMAGE_STORE,
      "readonly",
    );

    const request = transaction
      .objectStore(DRAFT_IMAGE_STORE)
      .get("selected");

    request.onsuccess = () => {
      resolve(
        request.result as
          | StoredImage
          | undefined,
      );
    };

    request.onerror = () => {
      reject(
        request.error ||
          new Error(
            "Unable to restore the selected image.",
          ),
      );
    };
  });

  db.close();

  if (!stored) {
    return null;
  }

  return new File(
    [stored.blob],
    stored.name,
    {
      type: stored.type,
      lastModified: Date.now(),
    },
  );
}

async function clearDraftImage(): Promise<void> {
  if (typeof indexedDB === "undefined") {
    return;
  }

  const db = await openDraftImageDb();

  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(
      DRAFT_IMAGE_STORE,
      "readwrite",
    );

    transaction
      .objectStore(DRAFT_IMAGE_STORE)
      .delete("selected");

    transaction.oncomplete = () => {
      resolve();
    };

    transaction.onerror = () => {
      reject(
        transaction.error ||
          new Error(
            "Unable to clear draft image storage.",
          ),
      );
    };
  });

  db.close();
}

/* =========================================================
   PAGE
   ========================================================= */

export default function SpecialOrderPage() {
  const router = useRouter();

  const {
    isAuthenticated,
    isLoading: authLoading,
  } = useAuth();

  const [form, setForm] =
    useState<SpecialOrderForm>(
      createEmptyForm,
    );

  const [selectedImage, setSelectedImage] =
    useState<File | null>(null);

  const [imagePreview, setImagePreview] =
    useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [successOrder, setSuccessOrder] =
    useState<SpecialOrderResponse | null>(null);

  const [errorMessage, setErrorMessage] =
    useState("");

  const [isRestoringDraft, setIsRestoringDraft] =
    useState(true);

  const [hasPendingDraft, setHasPendingDraft] =
    useState(false);

  const autoSubmitStarted =
    useRef(false);

  /* =======================================================
     FORM UPDATE
     ======================================================= */

  const updateField = (
    field: keyof SpecialOrderForm,
    value: string | number,
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  /* =======================================================
     IMAGE SELECTION
     ======================================================= */

  const handleImageChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setErrorMessage(
        "Please select a JPG, PNG, or WebP image.",
      );
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage(
        "The image must not be larger than 5 MB.",
      );
      return;
    }

    setErrorMessage("");
    setSelectedImage(file);

    const previewUrl =
      URL.createObjectURL(file);

    setImagePreview(previewUrl);
  };

  const removeImage = async () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setSelectedImage(null);
    setImagePreview(null);

    try {
      await clearDraftImage();
    } catch (error) {
      console.error(
        "Unable to clear draft image:",
        error,
      );
    }
  };

  /* =======================================================
     VALIDATION
     ======================================================= */

  const validateForm = () => {
    if (!form.partName.trim()) {
      return "Part Name is required.";
    }

    if (!form.partDescription.trim()) {
      return "Part Description is required.";
    }

    if (!form.vehicleName.trim()) {
      return "Vehicle Name is required.";
    }

    if (!form.vehicleMake.trim()) {
      return "Vehicle Make is required.";
    }

    if (!form.vehicleModel.trim()) {
      return "Vehicle Model is required.";
    }

    if (
      !form.vehicleYear ||
      form.vehicleYear < 1900 ||
      form.vehicleYear > 2100
    ) {
      return "Please enter a valid vehicle year.";
    }

    if (!form.chassisNumber.trim()) {
      return "Chassis Number is required.";
    }

    if (!form.faultDescription.trim()) {
      return "Fault Description is required.";
    }

    if (
      form.quantity < 1 ||
      form.quantity > 1000
    ) {
      return "Quantity must be between 1 and 1000.";
    }

    return null;
  };

  /* =======================================================
     DRAFT SAVE
     ======================================================= */

  const saveDraft = async () => {
    const draft = {
      form,
      hasImage: !!selectedImage,
      savedAt: new Date().toISOString(),
    };

    sessionStorage.setItem(
      DRAFT_KEY,
      JSON.stringify(draft),
    );

    if (selectedImage) {
      await saveDraftImage(
        selectedImage,
      );
    } else {
      await clearDraftImage();
    }
  };

  /* =======================================================
     DRAFT CLEAR
     ======================================================= */

  const clearDraft = async () => {
    sessionStorage.removeItem(
      DRAFT_KEY,
    );

    sessionStorage.removeItem(
      AUTO_SUBMIT_DRAFT_KEY,
    );

    try {
      await clearDraftImage();
    } catch (error) {
      console.error(
        "Unable to clear Special Order image draft:",
        error,
      );
    }
  };

  /* =======================================================
     DRAFT RESTORE
     ======================================================= */

  const restoreDraft =
    async (): Promise<boolean> => {
      const rawDraft =
        sessionStorage.getItem(
          DRAFT_KEY,
        );

      if (!rawDraft) {
        return false;
      }

      try {
        const parsed =
          JSON.parse(rawDraft);

        if (!parsed?.form) {
          await clearDraft();
          return false;
        }

        setForm({
          ...createEmptyForm(),
          ...parsed.form,
          quantity: Number(
            parsed.form.quantity,
          ),
          vehicleYear: Number(
            parsed.form.vehicleYear,
          ),
        });

        if (parsed.hasImage) {
          const restoredImage =
            await loadDraftImage();

          if (restoredImage) {
            setSelectedImage(
              restoredImage,
            );

            setImagePreview(
              URL.createObjectURL(
                restoredImage,
              ),
            );
          }
        }

        return true;
      } catch (error) {
        console.error(
          "Unable to restore Special Order draft:",
          error,
        );

        await clearDraft();

        return false;
      }
    };

  /* =======================================================
     RESTORE DRAFT ON PAGE LOAD
     ======================================================= */

  useEffect(() => {
    if (authLoading) {
      return;
    }

    const loadDraft = async () => {
      try {
        const restored =
          await restoreDraft();

        setHasPendingDraft(
          restored,
        );
      } catch (error) {
        console.error(
          "Unable to load Special Order draft:",
          error,
        );

        setHasPendingDraft(false);
      } finally {
        setIsRestoringDraft(false);
      }
    };

    loadDraft();
  }, [authLoading]);

  /* =======================================================
     IMAGE UPLOAD
     ======================================================= */

  const uploadAttachment = async (
    specialOrderId: string,
    file: File,
  ) => {
    const uploadUrlResponse =
      await specialOrderApiClient.post<UploadResponse>(
        `/special-orders/${specialOrderId}/upload-url`,
        {
          fileName: file.name,
          contentType: file.type,
          fileSize: file.size,
        },
      );

    const {
      uploadUrl,
      objectKey,
      publicUrl,
    } = uploadUrlResponse.data;

    const storageResponse =
      await fetch(uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": file.type,
        },
        body: file,
      });

    if (!storageResponse.ok) {
      throw new Error(
        "The image could not be uploaded to storage.",
      );
    }

    await specialOrderApiClient.post(
      `/special-orders/${specialOrderId}/attachments`,
      {
        fileName: file.name,
        objectKey,
        fileUrl: publicUrl,
        mimeType: file.type,
        fileSize: file.size,
      },
    );
  };

  /* =======================================================
     AUTO-SUBMIT RESTORED DRAFT
     ======================================================= */

  useEffect(() => {
    if (
      authLoading ||
      isRestoringDraft ||
      !hasPendingDraft ||
      !isAuthenticated ||
      autoSubmitStarted.current
    ) {
      return;
    }

    const shouldAutoSubmit =
      sessionStorage.getItem(
        AUTO_SUBMIT_DRAFT_KEY,
      ) === "true";

    if (!shouldAutoSubmit) {
      return;
    }

    autoSubmitStarted.current = true;

    const submitRestoredDraft =
      async () => {
        const validationError =
          validateForm();

        if (validationError) {
          sessionStorage.removeItem(
            AUTO_SUBMIT_DRAFT_KEY,
          );

          setErrorMessage(
            validationError,
          );

          return;
        }

        sessionStorage.removeItem(
          AUTO_SUBMIT_DRAFT_KEY,
        );

        try {
          setIsSubmitting(true);
          setErrorMessage("");

          const response =
            await specialOrderApiClient.post<SpecialOrderResponse>(
              "/special-orders",
              {
                partName:
                  form.partName.trim(),

                partNumber:
                  form.partNumber.trim() ||
                  undefined,

                partDescription:
                  form.partDescription.trim(),

                quantity:
                  Number(form.quantity),

                vehicleName:
                  form.vehicleName.trim(),

                vehicleMake:
                  form.vehicleMake.trim(),

                vehicleModel:
                  form.vehicleModel.trim(),

                vehicleYear:
                  Number(form.vehicleYear),

                chassisNumber:
                  form.chassisNumber.trim(),

                faultDescription:
                  form.faultDescription.trim(),

                additionalInformation:
                  form.additionalInformation.trim() ||
                  undefined,
              },
            );

          const createdOrder =
            response.data;

          if (selectedImage) {
            await uploadAttachment(
              createdOrder.id,
              selectedImage,
            );
          }

          await clearDraft();

          setSuccessOrder(
            createdOrder,
          );

          if (imagePreview) {
            URL.revokeObjectURL(
              imagePreview,
            );
          }

          setSelectedImage(null);
          setImagePreview(null);
          setHasPendingDraft(false);
        } catch (error: any) {
          console.error(
            "Automatic Special Order submission failed:",
            error,
          );

          const backendMessage =
            error?.response?.data
              ?.message;

          if (
            Array.isArray(
              backendMessage,
            )
          ) {
            setErrorMessage(
              backendMessage.join(
                ", ",
              ),
            );
          } else {
            setErrorMessage(
              backendMessage ||
                error?.message ||
                "Unable to submit your Special Order. Please try again.",
            );
          }
        } finally {
          setIsSubmitting(false);
        }
      };

    submitRestoredDraft();
  }, [
    authLoading,
    isRestoringDraft,
    hasPendingDraft,
    isAuthenticated,
    form,
    selectedImage,
    imagePreview,
  ]);

  /* =======================================================
     NORMAL FORM SUBMISSION
     ======================================================= */

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    setErrorMessage("");

    const validationError =
      validateForm();

    /*
     * Always validate before authentication.
     */
    if (validationError) {
      setErrorMessage(
        validationError,
      );
      return;
    }

    /*
     * Customer is not authenticated.
     *
     * Save the complete draft first,
     * then redirect to sign-in.
     */
    if (!isAuthenticated) {
      try {
        await saveDraft();

        sessionStorage.setItem(
          AUTO_SUBMIT_DRAFT_KEY,
          "true",
        );

        router.push(
          `/signin?returnTo=${encodeURIComponent(
            "/special-order",
          )}`,
        );
      } catch (error) {
        console.error(
          "Unable to save Special Order draft:",
          error,
        );

        setErrorMessage(
          "Unable to save your Special Order. Please try again.",
        );
      }

      return;
    }

    /*
     * Customer is authenticated.
     *
     * Create the Special Order.
     */
    try {
      setIsSubmitting(true);

      /*
       * STEP 1
       * Create the Special Order.
       */
      const response =
        await specialOrderApiClient.post<SpecialOrderResponse>(
          "/special-orders",
          {
            partName:
              form.partName.trim(),

            partNumber:
              form.partNumber.trim() ||
              undefined,

            partDescription:
              form.partDescription.trim(),

            quantity:
              Number(form.quantity),

            vehicleName:
              form.vehicleName.trim(),

            vehicleMake:
              form.vehicleMake.trim(),

            vehicleModel:
              form.vehicleModel.trim(),

            vehicleYear:
              Number(form.vehicleYear),

            chassisNumber:
              form.chassisNumber.trim(),

            faultDescription:
              form.faultDescription.trim(),

            additionalInformation:
              form.additionalInformation.trim() ||
              undefined,
          },
        );

      const createdOrder =
        response.data;

      /*
       * STEP 2
       * Upload image after the
       * Special Order has been created.
       */
      if (selectedImage) {
        await uploadAttachment(
          createdOrder.id,
          selectedImage,
        );
      }

      /*
       * STEP 3
       * Clear any existing draft.
       */
      await clearDraft();

      /*
       * STEP 4
       * Show confirmation.
       */
      setSuccessOrder(
        createdOrder,
      );

      if (imagePreview) {
        URL.revokeObjectURL(
          imagePreview,
        );
      }

      setSelectedImage(null);
      setImagePreview(null);
      setHasPendingDraft(false);
    } catch (error: any) {
      console.error(
        "Special Order submission failed:",
        error,
      );

      const backendMessage =
        error?.response?.data
          ?.message;

      if (
        Array.isArray(
          backendMessage,
        )
      ) {
        setErrorMessage(
          backendMessage.join(", "),
        );
      } else {
        setErrorMessage(
          backendMessage ||
            error?.message ||
            "Unable to submit your Special Order. Please try again.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  /* =======================================================
     AUTH LOADING
     ======================================================= */

  if (authLoading) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-brand" />
      </main>
    );
  }

  /* =======================================================
     DRAFT RESTORATION
     ======================================================= */

  if (
    isRestoringDraft &&
    !successOrder
  ) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-brand" />

          <p className="text-sm font-semibold text-slate-500">
            Restoring your Special Order...
          </p>
        </div>
      </main>
    );
  }

  /* =======================================================
     SUCCESS
     ======================================================= */

  if (successOrder) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-16">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-8 md:p-12 text-center">

            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-emerald-50 flex items-center justify-center">
              <CheckCircle2 className="w-11 h-11 text-emerald-600" />
            </div>

            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-600 mb-3">
              Special Order Submitted
            </p>

            <h1 className="text-3xl md:text-4xl font-black text-slate-900 mb-4">
              Your request has been received
            </h1>

            <p className="text-slate-500 leading-relaxed mb-8">
              Our team will review your request and
              contact you with the next steps.
            </p>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 mb-8">

              <p className="text-xs uppercase tracking-widest font-bold text-slate-400 mb-2">
                Reference Number
              </p>

              <p className="text-2xl font-black text-brand">
                {successOrder.referenceNumber}
              </p>

              <div className="mt-4 inline-flex items-center px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold uppercase tracking-wider">
                {successOrder.status}
              </div>

            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">

              <button
                type="button"
                onClick={() =>
                  router.push(
                    `/special-order/${successOrder.id}`,
                  )
                }
                className="px-6 py-3 rounded-xl bg-brand text-white font-bold hover:opacity-90 transition"
              >
                View Special Order
              </button>

              <button
                type="button"
                onClick={() =>
                  router.push(
                    "/special-orders",
                  )
                }
                className="px-6 py-3 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-50 transition"
              >
                My Special Orders
              </button>

            </div>

          </div>
        </div>
      </main>
    );
  }

  /* =======================================================
     FORM
     ======================================================= */

  return (
    <main className="min-h-screen bg-slate-50 pb-24">

      <section className="bg-linear-to-b from-white to-slate-50 border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 pt-10 pb-12">

          <button
            type="button"
            onClick={() =>
              router.back()
            }
            className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-brand transition mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>

          <div className="flex items-start gap-4">

            <div className="shrink-0 p-3 rounded-2xl bg-brand/10">
              <PackageSearch className="w-8 h-8 text-brand" />
            </div>

            <div>

              <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand mb-2">
                MotoPartNG Special Order
              </p>

              <h1 className="text-3xl md:text-5xl font-black tracking-tight text-slate-900">
                Can't find the part?
              </h1>

              <p className="mt-4 text-slate-500 max-w-2xl text-base md:text-lg leading-relaxed">
                Tell us exactly what you need and our
                team will source it for you.
              </p>

            </div>

          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 pt-10">

        <form
          onSubmit={handleSubmit}
          className="space-y-8"
        >

          {errorMessage && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700">
              {errorMessage}
            </div>
          )}

          {/* =================================================
              PART INFORMATION
              ================================================= */}

          <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">

            <div className="px-6 md:px-8 py-6 border-b border-slate-100">

              <h2 className="text-xl font-black text-slate-900">
                Part Information
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                Provide as much detail as possible about
                the part you need.
              </p>

            </div>

            <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-6">

              <Field
                label="Part Name"
                required
                value={form.partName}
                onChange={(value) =>
                  updateField(
                    "partName",
                    value,
                  )
                }
                placeholder="e.g. ABS Actuator Module"
              />

              <Field
                label="Part Number / OEM"
                value={form.partNumber}
                onChange={(value) =>
                  updateField(
                    "partNumber",
                    value,
                  )
                }
                placeholder="e.g. 52119-76342"
              />

              <div className="md:col-span-2">

                <TextArea
                  label="Part Description"
                  required
                  value={
                    form.partDescription
                  }
                  onChange={(value) =>
                    updateField(
                      "partDescription",
                      value,
                    )
                  }
                  placeholder="Describe the exact part you are looking for..."
                />

              </div>

              <Field
                label="Quantity"
                required
                type="number"
                min={1}
                max={1000}
                value={form.quantity}
                onChange={(value) =>
                  updateField(
                    "quantity",
                    Number(value),
                  )
                }
              />

              <div />

              <TextArea
                label="Fault Description"
                required
                value={
                  form.faultDescription
                }
                onChange={(value) =>
                  updateField(
                    "faultDescription",
                    value,
                  )
                }
                placeholder="Describe the fault or problem with the vehicle..."
              />

              <TextArea
                label="Additional Information"
                value={
                  form.additionalInformation
                }
                onChange={(value) =>
                  updateField(
                    "additionalInformation",
                    value,
                  )
                }
                placeholder="Any additional information that may help us..."
              />

            </div>
          </div>

          {/* =================================================
              VEHICLE INFORMATION
              ================================================= */}

          <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">

            <div className="px-6 md:px-8 py-6 border-b border-slate-100 flex items-center gap-3">

              <Car className="w-6 h-6 text-brand" />

              <div>

                <h2 className="text-xl font-black text-slate-900">
                  Vehicle Information
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  Accurate vehicle information helps us
                  identify the correct part.
                </p>

              </div>

            </div>

            <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-6">

              <Field
                label="Vehicle Name"
                required
                value={
                  form.vehicleName
                }
                onChange={(value) =>
                  updateField(
                    "vehicleName",
                    value,
                  )
                }
                placeholder="e.g. Toyota Venza"
              />

              <Field
                label="Vehicle Make"
                required
                value={
                  form.vehicleMake
                }
                onChange={(value) =>
                  updateField(
                    "vehicleMake",
                    value,
                  )
                }
                placeholder="e.g. Toyota"
              />

              <Field
                label="Vehicle Model"
                required
                value={
                  form.vehicleModel
                }
                onChange={(value) =>
                  updateField(
                    "vehicleModel",
                    value,
                  )
                }
                placeholder="e.g. Venza"
              />

              <Field
                label="Vehicle Year"
                required
                type="number"
                min={1900}
                max={2100}
                value={
                  form.vehicleYear
                }
                onChange={(value) =>
                  updateField(
                    "vehicleYear",
                    Number(value),
                  )
                }
              />

              <div className="md:col-span-2">

                <Field
                  label="Chassis Number"
                  required
                  value={
                    form.chassisNumber
                  }
                  onChange={(value) =>
                    updateField(
                      "chassisNumber",
                      value,
                    )
                  }
                  placeholder="Enter the vehicle chassis/VIN number"
                />

              </div>

            </div>
          </div>

          {/* =================================================
              IMAGE
              ================================================= */}

          <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">

            <div className="px-6 md:px-8 py-6 border-b border-slate-100">

              <h2 className="text-xl font-black text-slate-900">
                Part / Vehicle Image
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                Optional. Upload a clear image that may
                help us identify the part.
              </p>

            </div>

            <div className="p-6 md:p-8">

              {!selectedImage ? (
                <label className="border-2 border-dashed border-slate-300 rounded-2xl p-10 flex flex-col items-center justify-center cursor-pointer hover:border-brand hover:bg-brand/5 transition">

                  <ImagePlus className="w-10 h-10 text-slate-400 mb-4" />

                  <span className="font-bold text-slate-700">
                    Upload an image
                  </span>

                  <span className="text-sm text-slate-400 mt-1">
                    JPG, PNG or WebP · Maximum 5 MB
                  </span>

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={
                      handleImageChange
                    }
                  />

                </label>
              ) : (

                <div className="relative max-w-md">

                  {imagePreview && (
                    <img
                      src={imagePreview}
                      alt="Selected attachment"
                      className="w-full max-h-80 object-cover rounded-2xl border border-slate-200"
                    />
                  )}

                  <button
                    type="button"
                    onClick={
                      removeImage
                    }
                    className="absolute top-3 right-3 w-9 h-9 rounded-full bg-slate-900/80 text-white flex items-center justify-center hover:bg-red-600 transition"
                    aria-label="Remove image"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <p className="text-sm text-slate-500 mt-3 truncate">
                    {selectedImage.name}
                  </p>

                </div>
              )}

            </div>
          </div>

          {/* =================================================
              SUBMIT
              ================================================= */}

          <div className="bg-white border border-slate-200 rounded-3xl shadow-sm p-6 md:p-8">

            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">

              <div>

                <h2 className="text-lg font-black text-slate-900">
                  Ready to submit?
                </h2>

                <p className="text-sm text-slate-500 mt-1 max-w-xl">
                  Review your information before
                  submitting your Special Order request.
                </p>

              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-brand text-white font-black shadow-lg hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed transition"
              >

                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Submit Special Order
                  </>
                )}

              </button>

            </div>
          </div>

        </form>
      </section>
    </main>
  );
}

/* =========================================================
   FIELD COMPONENT
   ========================================================= */

interface FieldProps {
  label: string;
  required?: boolean;
  value: string | number;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  min?: number;
  max?: number;
}

function Field({
  label,
  required,
  value,
  onChange,
  placeholder,
  type = "text",
  min,
  max,
}: FieldProps) {
  return (
    <div>

      <label className="block text-sm font-bold text-slate-700 mb-2">
        {label}

        {required && (
          <span className="text-red-500 ml-1">
            *
          </span>
        )}
      </label>

      <input
        type={type}
        value={value}
        min={min}
        max={max}
        onChange={(event) =>
          onChange(
            event.target.value,
          )
        }
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/10"
      />

    </div>
  );
}

/* =========================================================
   TEXTAREA COMPONENT
   ========================================================= */

interface TextAreaProps {
  label: string;
  required?: boolean;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

function TextArea({
  label,
  required,
  value,
  onChange,
  placeholder,
}: TextAreaProps) {
  return (
    <div>

      <label className="block text-sm font-bold text-slate-700 mb-2">
        {label}

        {required && (
          <span className="text-red-500 ml-1">
            *
          </span>
        )}
      </label>

      <textarea
        value={value}
        onChange={(event) =>
          onChange(
            event.target.value,
          )
        }
        placeholder={placeholder}
        rows={4}
        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition resize-y focus:border-brand focus:ring-2 focus:ring-brand/10"
      />

    </div>
  );
}