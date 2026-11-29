import { getUserSession } from "@/lib/auth/auth";
import AdminPortalShellClient from "./AdminPortalShellClient";

export async function AdminPortalShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const initialUser = await getUserSession();

  return (
    <AdminPortalShellClient initialUser={initialUser}>
      {children}
    </AdminPortalShellClient>
  );
}