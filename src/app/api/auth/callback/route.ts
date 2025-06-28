import { NextResponse } from "next/server";

// Callback específico para Email Verification do Better Auth
// O Better Auth gerencia automaticamente callbacks do OAuth via [...all]/route.ts
export async function GET(request: Request) {
  const requestUrl = new URL(request.url);

  // Para Better Auth, redirecionamos para a rota principal de auth
  // que irá processar o callback adequadamente
  return NextResponse.redirect(new URL("/home", requestUrl.origin));
}
