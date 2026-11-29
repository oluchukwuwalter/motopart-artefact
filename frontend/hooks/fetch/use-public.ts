import { useInfiniteQuery, useMutation, useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/auth/api-client';

export const usePublicCategories = () => {
  return useQuery({
    queryKey: ['public-categories'],
    queryFn: async () => {
      const res = await apiClient.get('/public/categories');
      return res.data;
    }
  });
};

export const usePublicSubCategories = (categoryId: string | null) => {
  return useQuery({
    queryKey: ['public-subcategories', categoryId],
    queryFn: async () => {
      if (!categoryId) return [];
      const res = await apiClient.get(`/public/categories/${categoryId}/sub-categories`);
      return res.data;
    },
    enabled: !!categoryId // Only fires when a category is actually selected/hovered
  });
};

export const usePublicSearch = (query: string) => {
  return useQuery({
    queryKey: ['public-search', query],
    queryFn: async () => {
      if (!query.trim()) return [];
      const res = await apiClient.get(`/public/search?q=${encodeURIComponent(query)}`);
      return res.data;
    },
    enabled: query.trim().length > 2 // Only fire if query is longer than 2 character
  });
};

export const usePublicSubCategoryProducts = (subCategoryId: string) => {
  return useQuery({
    queryKey: ['public-subcategory-products', subCategoryId],
    queryFn: async () => {
      if (!subCategoryId) return null;
      const res = await apiClient.get(`/public/sub-categories/${subCategoryId}/products`);
      return res.data; 
    },
    enabled: !!subCategoryId
  });
  
};
export const usePublicShopDetails = (shopId: string) => {
  return useQuery({
    queryKey: ['public-shop-details', shopId],
    queryFn: async () => {
      if (!shopId) return null;
      const res = await apiClient.get(`/public/shops/${shopId}`);
      return res.data;
    },
    enabled: !!shopId
  });
};
export const usePublicInventoryDetails = (inventoryId: string | null) => {
  return useQuery({
    queryKey: ['public-inventory-details', inventoryId],
    queryFn: async () => {
      if (!inventoryId) return null;
      const res = await apiClient.get(`/public/inventory/${inventoryId}`);
      return res.data; 
    },
    enabled: !!inventoryId
  });
};



export const usePublicTestimonials = () => {
  return useQuery({
    queryKey: ['public-testimonials'],
    queryFn: async () => {
      const res = await apiClient.get('/public/testimonials');
      return res.data;
    }
  });
};

export const useSubmitFeedback = () => {
  return useMutation({
    mutationFn: async (data: { name: string; email: string; message: string }) => {
      const res = await apiClient.post('/public/feedback', data);
      return res.data;
    }
  });
};


export const usePublicFeaturedVendors = () => {
  return useQuery({
    queryKey: ['publicFeaturedVendors'],
    queryFn: async () => {
      // Matches the @Get('featured-vendors') route in your PublicController
      const response = await apiClient.get('/public/featured-vendors');
      console.log(response)
      return response.data;
    },
  });
};

// ==========================================
// DIRECTORY WIZARD HOOKS
// ==========================================
export const usePublicMarkets = (limit: number = 10) => {
  return useInfiniteQuery({
    queryKey: ['public-markets', limit],
    queryFn: async ({ pageParam = 1 }) => {
      const response = await apiClient.get(
        `/public/markets?page=${pageParam}&limit=${limit}`
      );
      return response.data;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.hasNextPage ? allPages.length + 1 : undefined,
  });
};

export const usePublicLanes = (marketId: string | null) => {
  return useInfiniteQuery({
    queryKey: ['public-lanes', marketId],
    queryFn: async ({ pageParam = 1 }) => {
      const response = await apiClient.get(`/public/lanes/${marketId}?page=${pageParam}&limit=10`);
      return response.data;
    },
    enabled: !!marketId,
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => lastPage.hasNextPage ? allPages.length + 1 : undefined,
  });
};

export const usePublicShopsByLane = (laneId: string | null) => {
  return useInfiniteQuery({
    queryKey: ['public-shops-by-lane', laneId],
    queryFn: async ({ pageParam = 1 }) => {
      const response = await apiClient.get(`/public/shops/lane/${laneId}?page=${pageParam}&limit=10`);
      return response.data;
    },
    enabled: !!laneId,
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => lastPage.hasNextPage ? allPages.length + 1 : undefined,
  });
};

export const usePublicVendors = (
  search: string = '',
  marketId: string = '',
  categoryId: string = '',
) => {
  return useQuery({
    queryKey: ['public-vendors', search, marketId, categoryId],
    queryFn: async () => {
      const params = new URLSearchParams();

      if (search.trim()) {
        params.set('search', search.trim());
      }

      if (marketId) {
        params.set('marketId', marketId);
      }

      if (categoryId) {
        params.set('categoryId', categoryId);
      }

      params.set('page', '1');
      params.set('limit', '50');

      const res = await apiClient.get(
        `/public/vendors?${params.toString()}`
      );

      return res.data;
    },
  });
};