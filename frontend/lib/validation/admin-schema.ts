import { z } from "zod";

// Inventory: Removed vehicleModel. Keeps Make and Description.
export const InventorySchema = z.object({
  name: z.string().min(2, "Name required"),
  description: z.string().min(5, "Description required"),
});

// --- 3. Final Combined Schema (For reference or final submissions) ---
export const itemSchema = z.object({
  marketId: z.string().min(1),
  laneId: z.string().min(1),
  categoryId: z.string().min(1),
  subCategoryId: z.string().min(1),
  ...InventorySchema.shape,
});

// --- 4. Exported Types ---
export type ItemSchema = z.infer<typeof itemSchema>;


// --- 1. Base Reusable Schemas ---
const baseSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().min(5, "Description must be at least 5 characters"),
});

// --- 2. Step-Specific Schemas ---

// Market: Added Location & Address. Keeps Description.
export const MarketSchema = baseSchema.extend({
 state: z.string().min(2, "State is required"),
  address: z.string().min(5, "Full address is required"),
});

// Lane: Uses baseSchema (Name + Description)
export const LaneSchema = baseSchema;

// Category: Uses baseSchema (Name + Description, NO images)
export const CategorySchema = baseSchema;

// Sub-Category: Uses baseSchema (Name + Description, NO images)
export const SubCategorySchema = baseSchema;
// Global Item
export const GlobalItemSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  partNumber: z
    .string()
    .max(255, "Part number is too long")
    .optional()
    .or(z.literal("")),
  description: z
    .string()
    .min(5, "Description must be at least 5 characters"),
});

export type GlobalItemInput = z.infer<typeof GlobalItemSchema>;


// --- 3. Exported Types ---
export type MarketInput = z.infer<typeof MarketSchema>;
export type LaneInput = z.infer<typeof LaneSchema>;
export type CategoryInput = z.infer<typeof CategorySchema>;
export type SubCategoryInput = z.infer<typeof SubCategorySchema>;
export type InventoryInput = z.infer<typeof InventorySchema>;