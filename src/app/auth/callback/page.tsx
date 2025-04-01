"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/app/lib/supabase/client";
import * as Typography from "@/app/components/Typography";
import { Card } from "@/components/ui/card";

export default function AuthCallbackPage() {
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "error" | "success">(
    "loading"
  );
  const supabase = createClient();

  useEffect(() => {
    const handleCallback = async () => {
      try {
        console.log("Iniciando processo de callback");
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();

        if (error) {
          console.error("Erro na autenticação:", error);
          setStatus("error");
          return;
        }

        if (session) {
          const isLoginAttempt =
            new URLSearchParams(window.location.search).get("mode") === "login";
          const isNewUser =
            session.user.app_metadata.provider === "google" &&
            session.user.created_at === session.user.last_sign_in_at;

          if (isLoginAttempt && isNewUser) {
            await supabase.auth.signOut();
            router.push("/sign-up?error=no_account");
            return;
          }

          console.log("Redirecionando para /home");
          setStatus("success");
          router.push("/home");
        } else {
          console.log("Sem sessão válida");
          setStatus("error");
        }
      } catch (error) {
        console.error("Erro no callback:", error);
        setStatus("error");
      }
    };

    handleCallback();
  }, [router, supabase.auth]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <div className="text-center">
            <Typography.H1>Autenticando...</Typography.H1>
            <Typography.P>
              Por favor, aguarde enquanto processamos seu login.
            </Typography.P>
          </div>
        </Card>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <div className="text-center">
            <Typography.H1>Erro na Autenticação</Typography.H1>
            <Typography.P>
              O link é inválido ou expirou. Por favor, tente fazer login
              novamente.
            </Typography.P>
          </div>
        </Card>
      </div>
    );
  }

  return null;
}
