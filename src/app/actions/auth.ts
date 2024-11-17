'use server';

import { createClient } from '@/app/lib/supabase/server';

interface SignUpData {
  email: string;
  password: string;
  name: string;
}

export async function signUpAction(data: SignUpData) {
  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email: data.email,
    password: data.password,
    options: {
      data: {
        name: data.name,
      },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  return { success: true };
}