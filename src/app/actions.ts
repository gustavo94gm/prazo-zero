"use server";

import { auth } from "@/lib/auth";
import { z } from "zod";
import { redirect } from "next/navigation";
import { APIError } from "better-auth/api";

// Schemas de validação
const emailSchema = z.object({
  email: z.string().email("Email inválido"),
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres").optional(),
});

const signInSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
});

// Action para sign up
export async function signUpAction(
  prevState: { error?: string; success?: boolean; message?: string } | null,
  formData: FormData
) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const name = formData.get("name") as string;

  // Validação
  const validation = emailSchema.safeParse({ email, name });
  if (!validation.success) {
    return {
      error: validation.error.errors[0].message,
    };
  }

  try {
    await auth.api.signUpEmail({
      body: {
        email,
        password,
        name,
      },
    });

    return {
      success: true,
      message: "Conta criada com sucesso! Você já pode fazer login.",
    };
  } catch (error) {
    console.error("Erro no signup:", error);
    if (error instanceof APIError) {
      return { error: error.message };
    }
    return { error: "Erro inesperado ao criar conta" };
  }
}

// Action para sign in
export async function signInAction(
  prevState: { error?: string; success?: boolean; message?: string } | null,
  formData: FormData
) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  // Validação
  const validation = signInSchema.safeParse({ email, password });
  if (!validation.success) {
    return {
      error: validation.error.errors[0].message,
    };
  }

  try {
    await auth.api.signInEmail({
      body: {
        email,
        password,
      },
    });
  } catch (error) {
    console.error("Erro no signin:", error);
    if (error instanceof APIError) {
      return { error: error.message };
    }
    return { error: "Erro inesperado ao fazer login" };
  }

  // Redirecionar após login bem-sucedido (fora do try/catch)
  redirect("/home");
}

// Action para login social (Google)
export async function signInWithProviderAction(provider: "google") {
  let redirectUrl: string | undefined;

  try {
    const result = await auth.api.signInSocial({
      body: {
        provider,
        callbackURL: "/home",
      },
    });

    redirectUrl = result?.url;
  } catch (error) {
    console.error("Erro no login social:", error);
    if (error instanceof APIError) {
      return { error: error.message };
    }
    return { error: "Erro inesperado ao fazer login social" };
  }

  // Redirecionar para a URL de autenticação do provider (fora do try/catch)
  if (redirectUrl) {
    redirect(redirectUrl);
  } else {
    return { error: "Erro ao gerar URL de autenticação" };
  }
}

// Action para reset de senha
export async function resetPasswordAction(
  prevState: { error?: string; success?: boolean; message?: string } | null,
  formData: FormData
) {
  const email = formData.get("email") as string;

  // Validação
  const validation = z.string().email().safeParse(email);
  if (!validation.success) {
    return { error: "Email inválido" };
  }

  try {
    await auth.api.forgetPassword({
      body: {
        email,
        redirectTo: `${process.env.BETTER_AUTH_URL}/reset-password`,
      },
    });

    return {
      success: true,
      message: "Instruções de redefinição de senha enviadas para seu email",
    };
  } catch (error) {
    console.error("Erro no reset de senha:", error);
    if (error instanceof APIError) {
      return { error: error.message };
    }
    return { error: "Erro inesperado ao tentar redefinir senha" };
  }
}

// Função auxiliar para Magic Link (se quisermos manter)
export async function signInWithMagicLink(email: string) {
  // Para Better Auth, usamos o email OTP
  try {
    await auth.api.sendVerificationEmail({
      body: {
        email,
        callbackURL: "/home",
      },
    });

    return {
      success: true,
      message: "Link de verificação enviado para seu email.",
    };
  } catch (error) {
    console.error("Erro ao enviar magic link:", error);
    if (error instanceof APIError) {
      return {
        success: false,
        error: error.message,
      };
    }
    return {
      success: false,
      error: "Ocorreu um erro inesperado. Por favor tente novamente.",
    };
  }
}
