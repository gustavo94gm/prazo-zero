import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseCredentials } from "./supabase-config";

export const createClient = () => {
  const { supabaseUrl, supabaseKey } = getSupabaseCredentials();
  return createBrowserClient(supabaseUrl, supabaseKey);
};