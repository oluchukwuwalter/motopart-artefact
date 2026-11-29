import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { getQueryClient } from "@/lib/get-query-client";
import { apiClient } from "@/lib/auth/api-client";
import VendorDashboard from "@/components/vendor/dashboard/VendorDashboard";

export default async function VendorDashboardPage() {
  const queryClient = getQueryClient();

  await queryClient.prefetchQuery({
    queryKey: ["vendor-profile"],
    queryFn: async () =>
      (await apiClient.get("/vendor/profile")).data,
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <VendorDashboard />
    </HydrationBoundary>
  );
}