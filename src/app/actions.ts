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
        ? "https://seu-site-de-producao.com"
        : "http://localhost:3000");

    const redirectTo = `${siteUrl}/auth/callback`;

    // Verifica se usuário já existe
    const { data: existingUser } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: false,
        captchaToken: turnstileToken,
      },
    });

    // Se o usuário não existe, cria um novo perfil
    if (!existingUser) {
      // Alternativa usando createUser e metadata
      const { error: signUpError } = await supabase.auth.admin.createUser({
        email,
        email_confirm: false,
        user_metadata: {
          full_name: name,
          display_name: name,
        },
      });

      if (signUpError) {
        console.error("Erro na criação de usuário:", signUpError);
        return { error: signUpError.message };
      }
    }

    // Envia magic link
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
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
  const password = formData.get("password") as string;
  const turnstileToken = formData.get("turnstileToken") as string;
  const supabase = await createClient();

  try {
    // Primeiro verifica se o usuário existe e a senha está correta
    const { error: verifyError } = await supabase.auth.signInWithPassword({
      email,
      password,
      options: {
        captchaToken: turnstileToken, // Adicionando o token do Turnstile
      },
    });

    if (verifyError) {
      console.error("Erro de verificação:", verifyError);
      return { error: verifyError.message };
    }

    // Se as credenciais estiverem corretas, faz logout e envia o magic link
    await supabase.auth.signOut();

    const { error: otpError } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: false,
        emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
        captchaToken: turnstileToken, // Adicionando o token do Turnstile também para o OTP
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
        ? "https://seu-site-de-producao.com"
        : "http://localhost:3000");

    const redirectTo = `${siteUrl}/auth/callback`;

    console.log(
      `Enviando magic link para: ${email} com redirecionamento para: ${redirectTo}`
    );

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
