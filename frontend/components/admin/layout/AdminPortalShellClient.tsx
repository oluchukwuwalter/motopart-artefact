"use client";

import { useState } from "react";
import AdminTopNavbar from "./AdminTopNavbar";
import { AdminSidebarNavClient } from "../AdminSideBar/AdminSidebarNavClient";

interface AdminUser {
  id: string;
  email: string;
  role: string;
  firstName?: string;
  lastName?: string;
}

interface AdminPortalShellClientProps {
  children: React.ReactNode;
  initialUser: AdminUser | null;
}

export default function AdminPortalShellClient({
  children,
  initialUser,
}: AdminPortalShellClientProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f5f7fa]">
      <AdminTopNavbar
        sidebarOpen={sidebarOpen}
        onMenuClick={() => setSidebarOpen((current) => !current)}
        initialUser={initialUser}
      />

      <div className="flex min-h-[calc(100vh-68px)]">
        <AdminSidebarNavClient
  initialUser={initialUser}
  isOpen={sidebarOpen}
  onClose={() => setSidebarOpen(false)}
/>

        <main className="min-w-0 flex-1 bg-[#f5f7fa]">
          <div className="mx-auto w-full max-w-[1440px] p-4 sm:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}