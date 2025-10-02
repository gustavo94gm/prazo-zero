export interface AwiseProductAttributes {
  name: string;
  code: string;
  unit: string;
  minimumStock: number;
  price: number;
  service: boolean;
  imagesUrl: string[];
  totalImagesUrl: number;
  barCode: string;
  netWeight: number;
  grossWeight: number;
  purpose: string;
  createdDateTime: string;
  changedDateTime: string;
  margin: number;
  metaProductId: string;
  variations: Record<string, string>;
  supplierReferences: unknown[];
  nuvemshopUnrecoverableSyncError: boolean;
  sendToEcommerce: boolean;
}

export interface AwiseProduct {
  type: string;
  id: string;
  attributes: AwiseProductAttributes;
  links: Record<string, unknown>;
  relationships: Record<string, unknown>;
}

export interface AwiseApiResponse {
  success: boolean;
  data: {
    data: AwiseProduct[];
  };
  message?: string;
}
