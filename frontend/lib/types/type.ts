export interface ItemDetailsModalProps {
  isOpen: boolean;
  isLoading?: boolean;
  onClose: () => void;
  item: any;
  globalItem: any;
  shop: any;
  market: any;
  relatedItems: any[];
  onSelectItem: (id: string) => void;
  formatNaira: (amount: number) => string;
  onContact: (method: string) => void;
}

//vendor items type
export type VendorItem = { 
  id: string; 
  price: number; 
  quantity: number;
  image: string;
  description: string;
  make: string;
  model: string;
};