import { AdminPortalShell } from "@/components/admin/layout/AdminPortalShell";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminPortalShell>{children}</AdminPortalShell>;
}