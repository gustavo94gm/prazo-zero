import { z } from 'zod';

export const emailSchema = z.object({
  email: z.email('Email inválido'),
});

export const signUpSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  email: z.email('Email inválido'),
});

export type EmailFormValues = z.infer<typeof emailSchema>;
export type SignUpFormValues = z.infer<typeof signUpSchema>;
