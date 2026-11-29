import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/auth/api-client";

// ============================================================
// VENDOR PROFILE
// ============================================================

export const useVendorProfile = () => {
  return useQuery({
    queryKey: ["vendor-profile"],
    queryFn: async () => {
      const res = await apiClient.get("/vendor/profile");
      return res.data;
    },
  });
};

// ============================================================
// SHOP
// ============================================================

export const useCreateShop = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (data: any) =>
      apiClient.post("/vendor/shop", data),

    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["vendor-profile"],
      });
    },
  });
};

export const useUpdateShopLocation = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (data: {
      marketId: string;
      laneId: string;
    }) =>
      apiClient.patch(
        "/vendor/shop/location",
        data,
      ),

    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["vendor-profile"],
      });
    },
  });
};

// ============================================================
// INVENTORY
// ============================================================

export interface InventoryPayload {
  globalItemId: string;
  make: string;
  model: string;
  description?: string;
  price: number;
  quantity: number;
  image?: string;
}

export const useAddInventoryItem = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (data: InventoryPayload) =>
      apiClient.post(
        "/vendor/inventory",
        data,
      ),

    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["vendor-profile"],
      });

      qc.invalidateQueries({
        queryKey: ["vendor-inventory"],
      });
    },
  });
};

export interface UpdateInventoryPayload {
  globalItemId?: string;
  make?: string;
  model?: string;
  description?: string;
  price?: number;
  quantity?: number;
  image?: string;
}

export const useUpdateInventoryItem = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: UpdateInventoryPayload;
    }) =>
      apiClient.patch(
        `/vendor/inventory/${id}`,
        data,
      ),

    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["vendor-profile"],
      });

      qc.invalidateQueries({
        queryKey: ["vendor-inventory"],
      });
    },
  });
};

export const useRemoveInventoryItem = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (inventoryId: string) =>
      apiClient.delete(
        `/vendor/inventory/${inventoryId}`,
      ),

    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["vendor-profile"],
      });

      qc.invalidateQueries({
        queryKey: ["vendor-inventory"],
      });
    },
  });
};

// ============================================================
// LEGACY HOOKS
// ============================================================
// Retained temporarily for older components while the new
// vendor dashboard replaces the previous onboarding workflow.

export const useJoinCategory = () => {
  return useMutation({
    mutationFn: (data: {
      categoryIds: string[];
    }) =>
      apiClient.post(
        "/vendor/shop/categories",
        data,
      ),
  });
};

export const useRemoveCategory = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (categoryId: string) =>
      apiClient.delete(
        `/vendor/shop/categories/${categoryId}`,
      ),

    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["vendor-profile"],
      });
    },
  });
};

export const useJoinSubCategory = () => {
  return useMutation({
    mutationFn: (data: {
      subCategoryIds: string[];
    }) =>
      apiClient.post(
        "/vendor/shop/sub-categories",
        data,
      ),
  });
};

export const useRemoveSubCategory = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (subCategoryId: string) =>
      apiClient.delete(
        `/vendor/shop/sub-categories/${subCategoryId}`,
      ),

    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["vendor-profile"],
      });
    },
  });
};

export const useRemoveShop = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: () =>
      apiClient.delete(
        "/vendor/shop",
      ),

    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["vendor-profile"],
      });
    },
  });
};