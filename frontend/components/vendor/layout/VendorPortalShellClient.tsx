"use client";

import { useState } from "react";

import VendorTopNavbar from "./VendorTopNavbar";
import { VendorSidebarNavClient } from "../vendorSideBar/VendorSidebarNavClient";

interface VendorPortalShellClientProps {
  children: React.ReactNode;

  initialUser: {
    id: string;
    email: string;
    role: string;
    firstName?: string;
    lastName?: string;
  } | null;
}

export default function VendorPortalShellClient({
  children,
  initialUser,
}: VendorPortalShellClientProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f5f7fa]">

      {/* =====================================================
          FULL-WIDTH TOP NAVBAR
      ====================================================== */}

      <VendorTopNavbar
        sidebarOpen={sidebarOpen}
        onMenuClick={() =>
          setSidebarOpen((current) => !current)
        }
      />

      {/* =====================================================
          APPLICATION BODY
      ====================================================== */}

      <div className="flex min-h-[calc(100vh-68px)]">

        {/* ===================================================
            SIDEBAR
        ==================================================== */}

        <VendorSidebarNavClient
          initialUser={initialUser}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* ===================================================
            WORKSPACE
        ==================================================== */}

        <main className="min-w-0 flex-1 bg-[#f5f7fa]">
          <div className="mx-auto w-full max-w-[1440px] p-4 sm:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}