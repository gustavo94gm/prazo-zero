"use server";

import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { APIError } from "better-auth/api";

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
