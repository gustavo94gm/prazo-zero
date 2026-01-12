export interface AwiseProductAttributes {
  name: string;
  code: string;
  barCode: string;
  unit: string;
  price: number;
  service: boolean;
  imagesUrl: string[];
  netWeight: number;
  grossWeight: number;
  purpose: string;
  metaProductId: string;
  variations: Record<string, string>;
  sendToEcommerce: boolean;
  company: string;
  createdDateTime: string;
  changedDateTime: string;
  supplierReferences: unknown[];
  totalImagesUrl: number;
  margin: number;
  nuvemshopUnrecoverableSyncError: boolean;
  hasAvailableStock: boolean;
  isBellowMinimumStock: boolean;
  isBelowOrMinimumStock: boolean;
  isAboveOrMaximumStock: boolean;
  currentStock: number;
  maximumStock: number;
  minimumStock: number;
  brand?: string;
  htmlDescription?: string;
  metaProductName?: string;
  quantityInSaleIntents?: number;
}

export interface AwiseProduct {
  id: string;
  name: string;
  code: string;
  barCode: string;
  unit: string;
  price: number;
  service: boolean;
  imagesUrl: string[];
  netWeight: number;
  grossWeight: number;
  purpose: string;
  metaProductId: string;
  variations: Record<string, string> | null;
  sendToEcommerce: boolean;
  company: string;
  createdDateTime: string;
  changedDateTime: string;
  supplierReferences: unknown[];
  totalImagesUrl: number;
  margin: number;
  nuvemshopUnrecoverableSyncError: boolean;
  hasAvailableStock: boolean;
  isBellowMinimumStock: boolean;
  isBelowOrMinimumStock: boolean;
  isAboveOrMaximumStock: boolean;
  currentStock: number;
  maximumStock: number;
  minimumStock: number;
  brand?: string;
  htmlDescription?: string;
  metaProductName?: string;
  quantityInSaleIntents?: number;
}

export interface AwiseApiResponse {
  success: boolean;
  data: AwiseProduct[];
  message?: string;
}
