"use server";

import { headers, cookies } from "next/headers";
import { createClient } from "@/app/lib/supabase/server";

export async function logAction(operation: string, details: Record<string, unknown> = {}) {
  const headersList = await headers();
  const cookiesStore = await cookies();
  const clientIp = headersList.get('x-forwarded-for')?.split(',')[0]
    || headersList.get('x-real-ip')
    || headersList.get('cf-connecting-ip')
    || cookiesStore.get('client-ip')?.value
    || '';
  const userAgent = headersList.get("user-agent") ?? "";

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const userEmail = user?.email ?? "";
  const userId = user?.id ?? "";

  console.log(`[Log] Operation: ${operation}`);
  console.log("Client IP:", clientIp);
  console.log("User Agent:", userAgent);
  console.log("User Email:", userEmail);
  console.log("User ID:", userId);
  console.log("Details:", details);
}
