import { create } from 'zustand';
import type { Product } from '../types/product';

interface ProductStore {
  products: Product[];
  isLoading: boolean;
  error: string | null;
  setProducts: (products: Product[]) => void;
  addProduct: (product: Product) => void;
  updateProduct: (product: Product) => void;
  removeProduct: (productId: number) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useProductStore = create<ProductStore>((set) => ({
  products: [],
  isLoading: false,
  error: null,
  
  setProducts: (products) => set({ products }),
  
  addProduct: (product) => 
    set((state) => ({ 
      products: [...state.products, product] 
    })),
    
  updateProduct: (updatedProduct) => 
    set((state) => ({ 
      products: state.products.map(product => 
        product.id === updatedProduct.id ? updatedProduct : product
      )
    })),
    
  removeProduct: (productId) => 
    set((state) => ({ 
      products: state.products.filter(product => product.id !== productId)
    })),
    
  setLoading: (loading) => set({ isLoading: loading }),
  
  setError: (error) => set({ error }),
}));
