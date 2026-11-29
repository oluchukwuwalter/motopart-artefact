import { getUserSession } from "@/lib/auth/auth";
import { AdminSidebarNavClient } from "./AdminSidebarNavClient";

export async function AdminSidebarNav() {
  const initialUser = await getUserSession();

  return <AdminSidebarNavClient initialUser={initialUser} />;
}