"use server";

import { createClient } from "@/app/lib/supabase/server";
import { Provider } from "@supabase/supabase-js";

export async function signUpAction(formData: FormData) {
  const supabase = await createClient();
  const email = formData.get("email") as string;
  const name = formData.get("name") as string;
  const turnstileToken = formData.get("turnstileToken") as string;

  try {
    // Determinando a URL de redirecionamento correta
    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL ||
      (process.env.NODE_ENV === "production"
        ? "https://app.prazozero.com.br"
        : "http://localhost:3000");

    const redirectTo = `${siteUrl}/auth/callback`;

    // Usamos signInWithOtp com shouldCreateUser: true para criar o usuário se ele não existir
    // Esta abordagem utiliza o token do captcha apenas uma vez e lida com criação de usuário automaticamente
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: true, // Cria o usuário se ele não existir
        emailRedirectTo: redirectTo,
        data: {
          full_name: name,
          display_name: name,
        },
        captchaToken: turnstileToken,
      },
    });

    if (error) {
      console.error("Erro ao enviar magic link:", error);
      return { error: error.message };
    }

    console.log("Cadastro iniciado e magic link enviado com sucesso");
    return {
      success: true,
      message:
        "Link de acesso enviado para seu email. Por favor, verifique sua caixa de entrada.",
    };
  } catch (error) {
    console.error("Erro inesperado:", error);
    return { error: "Erro inesperado ao criar conta" };
  }
}

export async function signInAction(formData: FormData) {
  const email = formData.get("email") as string;
  const turnstileToken = formData.get("turnstileToken") as string;
  const supabase = await createClient();

  try {
    // Determinando a URL de redirecionamento correta
    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL ||
      (process.env.NODE_ENV === "production"
        ? "https://app.prazozero.com.br"
        : "http://localhost:3000");

    const redirectTo = `${siteUrl}/auth/callback`;

    // Em vez de verificar e depois enviar magic link (2 chamadas separadas),
    // vamos apenas diretamente enviar o magic link
    const { error: otpError } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: false,
        emailRedirectTo: redirectTo,
        captchaToken: turnstileToken,
      },
    });

    if (otpError) {
      console.error("Erro OTP:", otpError);
      return { error: otpError.message };
    }

    return {
      success: true,
      message:
        "Por favor, verifique seu email para fazer login através do link enviado",
    };
  } catch (error) {
    console.error("Erro inesperado no login:", error);
    return { error: "Erro inesperado ao tentar fazer login" };
  }
}

export async function resetPasswordAction(formData: FormData) {
  const email = formData.get("email") as string;
  const supabase = await createClient();

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/update-password`,
  });

  if (error) {
    return { error: error.message };
  }

  return {
    success: true,
    message: "Instruções de redefinição de senha enviadas para seu email",
  };
}

export async function signInWithProviderAction(
  provider: Provider,
  captchaToken?: string
) {
  const supabase = await createClient();

  // Se um token de captcha foi fornecido, podemos validá-lo manualmente aqui
  // antes de prosseguir com a autenticação OAuth
  if (captchaToken) {
    // A validação aconteceu no frontend, mas poderíamos implementar
    // uma validação adicional no servidor se necessário
  }

  const redirectURL =
    process.env.NODE_ENV === "production"
      ? `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`
      : "http://localhost:3000/auth/callback";

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      queryParams: {
        access_type: "offline",
        prompt: "consent",
      },
      redirectTo: redirectURL,
    },
  });

  if (error) {
    return { error: error.message };
  }

  return { url: data.url };
}

/**
 * Envia um magic link para login seguindo a documentação oficial do Supabase
 */
export async function signInWithMagicLink(
  email: string,
  captchaToken?: string
) {
  const supabase = await createClient();

  try {
    // Determinando a URL de redirecionamento correta
    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL ||
      (process.env.NODE_ENV === "production"
        ? "https://app.prazozero.com.br"
        : "http://localhost:3000");

    const redirectTo = `${siteUrl}/auth/callback`;

    // Usando apenas uma única chamada com o token do captcha
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: redirectTo,
        shouldCreateUser: false,
        captchaToken: captchaToken,
      },
    });

    if (error) {
      console.error("Erro ao enviar magic link:", error);
      return {
        success: false,
        error: error.message,
      };
    }

    return {
      success: true,
      message:
        "Link de acesso enviado para seu email. Por favor, verifique sua caixa de entrada.",
    };
  } catch (error) {
    console.error("Erro inesperado ao enviar magic link:", error);
    return {
      success: false,
      error: "Ocorreu um erro inesperado. Por favor tente novamente.",
    };
  }
}
