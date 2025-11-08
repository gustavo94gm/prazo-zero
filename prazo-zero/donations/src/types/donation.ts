import type { Product } from '@prazo-zero/api';

export interface DonationItem {
  product: Product;
  quantity: number;
}

export interface DonorInfo {
  name: string;
  marketName: string;
  contact: string;
  address: string;
}

export interface DonationState {
  selectedProducts: Product[];
  donationItems: DonationItem[];
  donorInfo: DonorInfo | null;
}

export type DonationStep = 1 | 2 | 3 | 4 | 5;
