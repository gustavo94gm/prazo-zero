"use server";

import { createClient } from "@/app/lib/supabase/server";
import { Provider } from "@supabase/supabase-js";

export async function signUpAction(formData: FormData) {
  const supabase = await createClient();
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const name = formData.get("name") as string;

  try {
    const {
      data: { user },
      error,
    } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
          display_name: name,
        },
        emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
      },
    });

    if (error) {
      console.error("Erro no signup:", error);
      return { error: error.message };
    }

    console.log("Signup bem sucedido");
    return { success: true };
  } catch (error) {
    console.error("Erro inesperado:", error);
    return { error: "Erro inesperado ao criar conta" };
  }
}

export async function signInAction(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const supabase = await createClient();

  try {
    // Primeiro verifica se o usuário existe e a senha está correta
    const { error: verifyError } = await supabase.auth.signInWithPassword({
      email,
      password,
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

export async function signInWithProviderAction(provider: Provider) {
  const supabase = await createClient();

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
