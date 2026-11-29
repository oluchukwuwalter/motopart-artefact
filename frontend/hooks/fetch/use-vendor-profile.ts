// hooks/fetch/use-vendor-profile.ts
import { apiClient } from "@/lib/auth/api-client";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useUpdateVendorProfile = () => {
  const qc = useQueryClient();
  return useMutation({
    // Changed to match your NestJS @Patch('personal') route
    mutationFn: (data: any) => apiClient.patch('/vendor/profile/personal', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['vendor-profile'] }),
  });
};

export const useUpdateShop = () => {
  const qc = useQueryClient();
  return useMutation({
    // Changed to match your NestJS @Patch('shop') route
    mutationFn: (data: any) => apiClient.patch('/vendor/profile/shop', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['vendor-profile'] }),
  });
};