import { CustomerHeader } from '@/components/home/header/CustomerHeader';
import CustomerPortalShellClient from './CustomerPortalShellClient';

interface CustomerPortalShellProps {
  children: React.ReactNode;
}

export default function CustomerPortalShell({
  children,
}: CustomerPortalShellProps) {
  return (
    <div className="min-h-screen bg-[#f5f7fa]">
      <CustomerHeader />

      <CustomerPortalShellClient>
        {children}
      </CustomerPortalShellClient>
    </div>
  );
}