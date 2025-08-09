"use server";

import { headers, cookies } from "next/headers";

export async function logAction(operation: string, details: Record<string, unknown> = {}) {
  const headersList = await headers();
  const cookiesStore = await cookies();
  const clientIp = headersList.get('x-forwarded-for')?.split(',')[0]
    || headersList.get('x-real-ip')
    || headersList.get('cf-connecting-ip')
    || cookiesStore.get('client-ip')?.value
    || '';
  const userAgent = headersList.get("user-agent") ?? "";

  console.log(`\x1b[33m[Log] Estado Realtime: ${operation}\x1b[0m`);
  console.log("IP da requisição:", clientIp);
  console.log("Agente:", userAgent);
  console.log("E-mail do usuário:", );
  console.log("ID do usuário:", );
  console.log("Detalhes:", details);
}
