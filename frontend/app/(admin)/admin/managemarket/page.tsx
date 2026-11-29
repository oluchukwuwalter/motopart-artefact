import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { getQueryClient } from "@/lib/get-query-client";
import { apiClient } from "@/lib/auth/api-client";
import MarketManagerClient from "@/components/admin/MarketManager/MarketManagerClient";

export default async function TaxonomyPage() {
  const queryClient = getQueryClient();
  await queryClient.prefetchQuery({
    queryKey: ['markets'],
    queryFn: async () => (await apiClient.get('/adminTaxonomy/markets')).data,
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <MarketManagerClient />
    </HydrationBoundary>
  );
}