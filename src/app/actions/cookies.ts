"use server";

import { cookies } from "next/headers";

const COOKIE_NAME = "diasParaVencimento";
const DEFAULT_DIAS = 14;

export async function setDiasParaVencimento(dias: number) {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, dias.toString(), {
    httpOnly: true,
    path: "/",
  });
}

export async function getDiasParaVencimento(): Promise<number> {
  const cookieStore = await cookies();
  const dias = cookieStore.get(COOKIE_NAME);
  return dias ? parseInt(dias.value) : DEFAULT_DIAS;
}
