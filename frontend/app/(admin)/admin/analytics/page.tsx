import AnalyticsClient from '@/components/admin/analytics-client';
import { getAnalytics } from '@/hooks/fetch/use-admin-analytics';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';

export default async function Page() {
  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: ['admin-analytics'],
    queryFn: getAnalytics,
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <AnalyticsClient />
    </HydrationBoundary>
  );
}