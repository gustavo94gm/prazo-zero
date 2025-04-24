import type { Product as ProductType } from "@/types/product";
import { z } from 'zod';

// Removido DonationStep

export interface DonationProduct {
  product: ProductType;
  quantity: number;
}

// Schema Zod para os dados de coleta
export const collectionDataSchema = z.object({
  name: z.string().min(3, { message: "Nome deve ter pelo menos 3 caracteres." }),
  email: z.string().email({ message: "Email inválido." }),
  phone: z.string().min(10, { message: "Telefone inválido." }), // Ajuste a validação conforme necessário (máscara, etc)
  address: z.string().min(5, { message: "Endereço deve ter pelo menos 5 caracteres." }),
  city: z.string().min(3, { message: "Cidade deve ter pelo menos 3 caracteres." }),
  state: z.string().length(2, { message: "Estado deve ter 2 caracteres (UF)." }),
  zip: z.string().length(8, { message: "CEP deve ter 8 caracteres." }), // Ajuste a validação conforme necessário (máscara, etc)
});

// Tipo inferido do schema Zod
export type CollectionData = z.infer<typeof collectionDataSchema>;

// Schema Zod para a quantidade do produto (será usado na etapa 2)
export const donationQuantitySchema = z.object({
  quantity: z.number().int().positive({ message: "Quantidade deve ser um número positivo." })
    // Adicionaremos a validação de estoque máximo dinamicamente no formulário
});

export type DonationQuantity = z.infer<typeof donationQuantitySchema>;
