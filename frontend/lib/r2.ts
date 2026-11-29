import { apiClient } from "@/lib/auth/api-client";

const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10 MB

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

type UploadUrlResponse = {
  uploadUrl: string;
  objectKey: string;
  publicUrl: string;
  expiresIn: number;
};

export async function uploadImageToR2(
  file: File,
  folder: string,
): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error(
      "Only JPG, PNG, and WebP images are supported.",
    );
  }

  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error("Image must not exceed 10 MB.");
  }

  const { data } = await apiClient.post<UploadUrlResponse>(
    "/storage/upload-url",
    {
      fileName: file.name,
      contentType: file.type,
      folder,
    },
  );

  if (!data?.uploadUrl || !data?.publicUrl) {
    throw new Error("Invalid upload URL response from server.");
  }

  const uploadResponse = await fetch(data.uploadUrl, {
    method: "PUT",
    headers: {
      "Content-Type": file.type,
    },
    body: file,
  });

  if (!uploadResponse.ok) {
    const errorText = await uploadResponse.text().catch(() => "");
    console.error("R2 upload failed:", {
      status: uploadResponse.status,
      response: errorText,
    });

    throw new Error(
      `Image upload failed (${uploadResponse.status}).`,
    );
  }

  return data.publicUrl;
}