import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/auth/api-client';

// ==========================================
// QUERIES
// ==========================================

// ------------------------------------------
// MARKET / LANE
// ------------------------------------------

export const useMarkets = () =>
  useQuery({
    queryKey: ['markets'],
    queryFn: async () =>
      (await apiClient.get('/generalTaxonomy/markets')).data,
  });

export const useLanes = (marketId: string | null) =>
  useQuery({
    queryKey: ['lanes', marketId],
    queryFn: async () =>
      (
        await apiClient.get(
          `/generalTaxonomy/markets/${marketId}/lanes`,
        )
      ).data,
    enabled: !!marketId,
  });

// ------------------------------------------
// MASTER PRODUCT CATALOGUE
// ------------------------------------------

// Categories are GLOBAL master data.
// They are NOT associated with a Market or Lane.

export const useCategories = () =>
  useQuery({
    queryKey: ['categories'],
    queryFn: async () =>
      (await apiClient.get('/generalTaxonomy/categories')).data,
  });

// Sub-categories depend only on Category.

export const useSubCategories = (categoryId: string | null) =>
  useQuery({
    queryKey: ['subcategories', categoryId],
    queryFn: async () =>
      (
        await apiClient.get(
          `/generalTaxonomy/categories/${categoryId}/sub-categories`,
        )
      ).data,
    enabled: !!categoryId,
  });

// GlobalItems depend only on SubCategory.

export const useGlobalItems = (subCategoryId: string | null) =>
  useQuery({
    queryKey: ['items', subCategoryId],
    queryFn: async () =>
      (
        await apiClient.get(
          `/generalTaxonomy/sub-categories/${subCategoryId}/items`,
        )
      ).data,
    enabled: !!subCategoryId,
  });

// ==========================================
// GENERIC ADMIN MUTATIONS
// ==========================================

export const useCreateNode = (invalidateKey: any[]) => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({
      url,
      data,
    }: {
      url: string;
      data: any;
    }) => apiClient.post(url, data),

    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: invalidateKey,
      });
    },
  });
};

export const useUpdateNode = (invalidateKey: any[]) => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({
      url,
      data,
    }: {
      url: string;
      data: any;
    }) => apiClient.patch(url, data),

    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: invalidateKey,
      });
    },
  });
};

export const useDeleteNode = (invalidateKey: any[]) => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (url: string) => apiClient.delete(url),

    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: invalidateKey,
      });
    },
  });
};