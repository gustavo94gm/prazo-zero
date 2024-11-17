import { redirect } from "next/navigation";
import { createClient } from "@/app/lib/supabase/server";
import Header from "./components/Header";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect("/sign-in");
  }

  return <div className="min-h-screen"><Header />{children}</div>;
}
