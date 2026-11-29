import CustomerPortalShell from '@/components/customer/layout/CustomerPortalShell';

export default function CustomerPortalLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <CustomerPortalShell>
      {children}
    </CustomerPortalShell>
  );
}