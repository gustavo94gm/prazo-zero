import { createClient } from "@/app/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const token_hash = requestUrl.searchParams.get("token_hash");
  const type = requestUrl.searchParams.get("type");

  if (token_hash && type) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({
      token_hash,
      type: type as "email" | "recovery" | "invite",
    });

    if (!error) {
      return NextResponse.redirect(new URL("/home", requestUrl.origin));
    }
  }

  return NextResponse.redirect(new URL("/sign-in", requestUrl.origin));
}