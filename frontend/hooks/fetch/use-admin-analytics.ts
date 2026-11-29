import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/auth/api-client';

export const getAnalytics = async () => {
  const { data } = await apiClient.get('/admin/analytics');
  return data;
};

export const useAdminAnalytics = (initialData: any) => {
  return useQuery({
    queryKey: ['admin/analytics'],
    queryFn: getAnalytics,
    initialData, // React Query uses this data immediately
  });
};