import type { ColumnDef } from '@tanstack/react-table';
import type { Product } from '@/features/inventory/types';
import { productNameColumn } from '@/features/inventory/components/ProductTable/columns/product-name';
import { stockColumn } from '@/features/inventory/components/ProductTable/columns/stock';
import { eanColumn } from '@/features/inventory/components/ProductTable/columns/ean';
import { weightColumn } from '@/features/inventory/components/ProductTable/columns/weight';
import { batchColumn } from '@/features/inventory/components/ProductTable/columns/batch';
import { expiryDateColumn } from '@/features/inventory/components/ProductTable/columns/expiry-date';
import { daysToExpireColumn } from '@/features/inventory/components/ProductTable/columns/days-to-expire';
import { createdAtColumn } from '@/features/inventory/components/ProductTable/columns/created-at';

export const productColumns: ColumnDef<Product>[] = [
  productNameColumn as ColumnDef<Product>,
  stockColumn as ColumnDef<Product>,
  eanColumn as ColumnDef<Product>,
  weightColumn as ColumnDef<Product>,
  batchColumn as ColumnDef<Product>,
  expiryDateColumn as ColumnDef<Product>,
  daysToExpireColumn as ColumnDef<Product>,
  createdAtColumn as ColumnDef<Product>,
];
