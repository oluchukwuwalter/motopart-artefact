
export type ContactMethod = 'WHATSAPP' | 'PHONE' | 'EMAIL';

//POPULAR ITEMS TYPES
export interface Shop {
  id: string;
  vendorId: string;
  marketId: string;
  isVerified: boolean,
  laneId: string;
  businessName: string;
  shopNumber: string;
  bizRegNum?: string;
  bizPhone: string;
  preferredContact: ContactMethod;
  bizEmail?: string;
  galleryImages: string[]; // <-- Added
}
export interface Market {
  id: string;
  name: string;
  state: string;
  address: string;
  description: string;
}

export interface Lane {
  id: string;
  marketId: string;
  name: string;
  description: string;
}



export interface GlobalItem {
  id: string;
  subCategoryId: string;
  name: string;
  description: string;
  // vehicleMake removed
}
export interface VendorInventory {
  id: string;
  shopId: string;
  globalItemId: string;
  image: string;
  vehicleMake: string;
  vehicleModel: string;
  description: string;
  price: number;
  qtyAvailable: number;
  createdAt: Date;
}