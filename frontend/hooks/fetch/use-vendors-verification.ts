import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { apiClient } from '@/lib/auth/api-client';

export interface VendorApproval {
  id: string;
  vendorId: string;
  businessName: string;
  shopNumber?: string;
  bizEmail?: string;
  bizPhone?: string;
  approvalStatus: 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  isVerified: boolean;
  featured: boolean;
  rejectionReason?: string | null;
  user?: {
    id: string;
    firstName?: string | null;
    lastName?: string | null;
    email: string;
  };
}

export const getVendors = async (): Promise<VendorApproval[]> => {
  const { data } = await apiClient.get('/admin/vendors');
  return data;
};

export const useVendors = () => {
  return useQuery<VendorApproval[]>({
    queryKey: ['admin-vendors'],
    queryFn: getVendors,
  });
};

export const useApproveVendor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (shopId: string) =>
      apiClient.patch(`/admin/vendors/${shopId}/approve`),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['admin-vendors'],
      });
    },
  });
};

export const useRejectVendor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      shopId,
      rejectionReason,
    }: {
      shopId: string;
      rejectionReason: string;
    }) =>
      apiClient.patch(`/admin/vendors/${shopId}/reject`, {
        rejectionReason,
      }),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['admin-vendors'],
      });
    },
  });
};

export const useSuspendVendor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      shopId,
      reason,
    }: {
      shopId: string;
      reason?: string;
    }) =>
      apiClient.patch(`/admin/vendors/${shopId}/suspend`, {
        reason,
      }),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['admin-vendors'],
      });
    },
  });
};

export const useUnverifyVendor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (shopId: string) =>
      apiClient.patch(`/admin/vendors/${shopId}/unverify`),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['admin-vendors'],
      });
    },
  });
};