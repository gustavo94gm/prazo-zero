import { z } from "zod";

export const productFormSchema = z.object({
  // Campos da produtos_info (para criar/buscar)
  nome_do_produto: z.string().min(1, "Nome é obrigatório"),
  peso_do_produto: z
    .number()
    .positive("Peso deve ser positivo")
    .min(0.01, "Peso mínimo é 0.01"),
  ean: z.string().regex(/^\d{13}$/, "EAN deve ter exatamente 13 dígitos"),

  // Campos específicos da tabela produtos (novos nomes de acordo com o schema)
  data_de_validade: z.string().refine((date) => {
    const inputDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return inputDate > today;
  }, "Data deve ser futura"),
  lote: z.string().min(1, "Lote é obrigatório"),
  quantidade_em_estoque: z
    .number()
    .int("Quantidade deve ser um número inteiro")
    .positive("Quantidade deve ser positiva")
    .min(1, "Quantidade mínima é 1"),
});

export type ProductFormData = z.infer<typeof productFormSchema>;
