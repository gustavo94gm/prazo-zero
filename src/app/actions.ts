"use server";

import { createClient } from "@/app/lib/supabase/server";
import { Provider } from '@supabase/supabase-js';

export async function signUpAction(formData: FormData) {
  const supabase = await createClient();
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const name = formData.get("name") as string;
  const phone = formData.get("phone") as string;

  const { data: { user }, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name,
        phone_number: phone,
      },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  if (user) {
    const { error: profileError } = await supabase
      .from('profiles')
      .upsert({
        id: user.id,
        name,
        phone_number: phone,
        updated_at: new Date().toISOString(),
      });

    if (profileError) {
      return { error: profileError.message };
    }
  }

  return { success: true };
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
  
  const redirectURL = process.env.NODE_ENV === 'production'
    ? `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`
    : 'http://localhost:3000/auth/callback';
  
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      queryParams: {
        access_type: 'offline',
        prompt: 'consent',
      },
      redirectTo: redirectURL,
    },
  });

  if (error) {
    return { error: error.message };
  }

  return { url: data.url };
}