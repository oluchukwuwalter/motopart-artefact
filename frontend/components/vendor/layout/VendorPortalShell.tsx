import { cookies } from "next/headers";

import VendorPortalShellClient from "./VendorPortalShellClient";

export default async function VendorPortalShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;

  let initialUser: {
    id: string;
    email: string;
    role: string;
    firstName?: string;
    lastName?: string;
  } | null = null;

  if (token) {
    try {
      const parts = token.split(".");

      if (parts.length !== 3) {
        throw new Error("Invalid JWT format");
      }

      const base64Url = parts[1];

      const base64 = base64Url
        .replace(/-/g, "+")
        .replace(/_/g, "/");

      const paddedBase64 =
        base64 + "=".repeat((4 - (base64.length % 4)) % 4);

      const jsonPayload = Buffer.from(
        paddedBase64,
        "base64",
      ).toString("utf-8");

      const decoded = JSON.parse(jsonPayload);

      initialUser = {
        id: decoded.id,
        email: decoded.email,
        role: decoded.role,
        firstName: decoded.firstName,
        lastName: decoded.lastName,
      };
    } catch (error) {
      console.error(
        "Failed to decode vendor access token:",
        error,
      );
    }
  }

  return (
    <VendorPortalShellClient
      initialUser={initialUser}
    >
      {children}
    </VendorPortalShellClient>
  );
}