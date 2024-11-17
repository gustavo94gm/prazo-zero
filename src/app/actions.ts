"use server";

import { createClient } from "@/app/lib/supabase/server";
import { Provider } from '@supabase/supabase-js';

export async function signUpAction(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const name = formData.get("name") as string;
  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: name,
      },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  return {
    success: true,
    message: "Por favor, verifique seu email para confirmar o cadastro",
  };
}

export async function signInAction(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const supabase = await createClient();

  // Primeiro verifica se o usuário existe e a senha está correta
  const { error: verifyError } = await supabase.auth.signInWithPassword({
    email,
    password
  });

  if (verifyError) {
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
    return { error: otpError.message };
  }

  return {
    success: true,
    message: "Por favor, verifique seu email para fazer login através do link enviado",
  };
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
  
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      queryParams: {
        access_type: 'offline',
        prompt: 'consent',
      },
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  return { url: data.url };
}