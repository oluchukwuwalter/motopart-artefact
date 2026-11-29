import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/auth/api-client';

export const useFeaturedVendors = () => {
  return useQuery({
    queryKey: ['featuredVendors'],
    queryFn: async () => {
      const response = await apiClient.get('/admin/featured-vendors');
      return response.data;
    },
  });
};

export const useFeatureVendorByEmail = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (email: string) => {
      const response = await apiClient.post('/admin/featured-vendors/feature', { email });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['featuredVendors'] });
    },
  });
};

export const useUnfeatureVendor = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (vendorProfileId: string) => {
      const response = await apiClient.patch(`/admin/featured-vendors/${vendorProfileId}/unfeature`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['featuredVendors'] });
    },
  });
};