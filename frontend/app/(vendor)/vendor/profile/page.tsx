import { dehydrate, HydrationBoundary } from "@tanstack/react-query";

import { getQueryClient } from "@/lib/get-query-client";
import { apiClient } from "@/lib/auth/api-client";

import VendorProfile from "@/components/vendor/vendorprofile/VendorProfile";

export default async function VendorProfilePage() {
  const queryClient = getQueryClient();

  await queryClient.prefetchQuery({
    queryKey: ["vendor-profile"],
    queryFn: async () => {
      const response = await apiClient.get("/vendor/profile");
      return response.data;
    },
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <VendorProfile />
    </HydrationBoundary>
  );
}