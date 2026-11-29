import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import AnalyticsClient from '@/components/admin/analytics-client';
import MarketAdminClient from '@/components/admin/market-admin-client';
import { getAnalytics } from '@/hooks/fetch/use-admin-analytics';
import { getUserSession } from '@/lib/auth/auth';

export default async function Page() {
  const session = await getUserSession();
  const userRole = session?.role;
  if (userRole === 'MARKETADMIN') {
    return <MarketAdminClient />;
  }

  const queryClient = new QueryClient();
  if (userRole === 'SUPERADMIN') {
    await queryClient.prefetchQuery({
      queryKey: ['admin-analytics'],
      queryFn: getAnalytics,
    });
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      {userRole === 'SUPERADMIN' ? (
        <AnalyticsClient />
      ) : (
        <div className="p-8 text-center text-slate-500">
          You do not have permission to view this page.
        </div>
      )}
    </HydrationBoundary>
  );
}