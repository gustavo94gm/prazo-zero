import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
  const cookieStore = await cookies();
  const diasParaVencimento = cookieStore.get("diasParaVencimento");

  return NextResponse.json({
    diasParaVencimento: diasParaVencimento
      ? Number(diasParaVencimento.value)
      : 14,
  });
}

export async function POST(request: Request) {
  const { dias } = await request.json();
  const cookieStore = await cookies();

  cookieStore.set("diasParaVencimento", dias.toString(), {
    maxAge: 365 * 24 * 60 * 60,
    path: "/",
  });

  return NextResponse.json({ success: true });
}
