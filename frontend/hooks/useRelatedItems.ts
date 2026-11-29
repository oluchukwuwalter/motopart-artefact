// hooks/useRelatedItems.ts
import { DUMMY_VENDOR_INVENTORY, DUMMY_GLOBAL_ITEMS } from '@/lib/constants';

export const useRelatedItems = (productId: string | null, limit: number = 4) => {
  if (!productId) return [];

  // Find the selected product and its global info
  const selectedInv = DUMMY_VENDOR_INVENTORY.find(i => i.id === productId);
  const selectedGlobal = DUMMY_GLOBAL_ITEMS.find(gi => gi.id === selectedInv?.globalItemId);

  if (!selectedGlobal) return [];

  const activeSubCatId = selectedGlobal.subCategoryId;

  // Strictly find global items that share this exact subcategory
  const globalIdsInSameSubCat = DUMMY_GLOBAL_ITEMS
    .filter(gi => gi.subCategoryId === activeSubCatId)
    .map(gi => gi.id);

  // Return formatted inventory items
  return DUMMY_VENDOR_INVENTORY
    .filter(inv => globalIdsInSameSubCat.includes(inv.globalItemId) && inv.id !== productId)
    .slice(0, limit)
    .map(inv => ({
      ...inv,
      globalName: DUMMY_GLOBAL_ITEMS.find(gi => gi.id === inv.globalItemId)?.name || "Unknown Item",
    }));
};