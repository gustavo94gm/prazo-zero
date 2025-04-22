"use server";

import { headers } from "next/headers";

export async function logAction(operation: string, details: Record<string, unknown> = {}) {
  const headersList = await headers();
  const clientIp = headersList.get("x-client-ip");
  const userAgent = headersList.get("user-agent");

  console.log(`[Log] Operation: ${operation}`);
  console.log("Client IP:", clientIp);
  console.log("User Agent:", userAgent);
  console.log("Details:", details);
}
