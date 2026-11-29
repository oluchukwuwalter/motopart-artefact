import VendorPortalShell from "@/components/vendor/layout/VendorPortalShell";

export default function VendorLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <VendorPortalShell>
      {children}
    </VendorPortalShell>
  );
}