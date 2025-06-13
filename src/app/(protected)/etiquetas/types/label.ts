import { ProductWithStatus } from "@/store/useProductStore";

export interface LabelData {
  lote: string;
  quantidade: number;
  nomeProduto: string;
  ean: string;
}

export interface ProductWithQuantity extends ProductWithStatus {
  labelQuantity: number;
}

export interface BulkLabelRequest {
  products: ProductWithQuantity[];
  totalLabels: number;
}

export interface LabelGenerationOptions {
  preview?: boolean;
  customQuantities?: Record<number, number>;
  separateByProduct?: boolean;
}

export type ProductTableColumn =
  | "nome_do_produto"
  | "ean"
  | "lote_do_produto"
  | "quantidade_em_estoque"
  | "data_de_validade_do_produto"
  | "status"
  | "data_de_cadastro";

export type SortDirection = "asc" | "desc";

export interface ProductFilter {
  search: string;
  status: "all" | "normal" | "near_expiration" | "expired";
  minStock: number;
  maxStock: number;
  sortBy: ProductTableColumn;
  sortDirection: SortDirection;
}
