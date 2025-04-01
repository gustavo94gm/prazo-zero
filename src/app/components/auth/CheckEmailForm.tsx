"use client";

import { Button } from "@/components/ui/button";
import { signInWithMagicLink } from "@/app/actions";
import { useState } from "react";
import { LuLoader, LuMail } from "react-icons/lu";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import toast from "react-hot-toast";
import { TurnstileWidget } from "./TurnstileWidget";

interface CheckEmailFormProps {
  email: string;
}

export function CheckEmailForm({ email }: CheckEmailFormProps) {
  const [loading, setLoading] = useState(false);
  const [showTurnstile, setShowTurnstile] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string | undefined>(
    undefined
  );
  const emailMasked = maskEmail(email);

  // Função para lidar com o clique no botão de reenviar
  function handleResendButtonClick() {
    setShowTurnstile(true);
  }

  async function handleResendEmail() {
    if (!email) {
      toast.error(
        "Email não disponível. Por favor, tente fazer login novamente."
      );
      return;
    }

    // Se o Turnstile está sendo exibido, precisamos do token
    if (showTurnstile && !turnstileToken) {
      toast.error("Por favor, complete a verificação de segurança");
      return;
    }

    setLoading(true);
    try {
      const result = await signInWithMagicLink(email, turnstileToken);

      if (!result.success) {
        toast.error(result.error || "Erro ao reenviar o link de acesso");
      } else {
        toast.success("Link de acesso reenviado com sucesso!");
        // Resetar o estado para ocultar o Turnstile após o envio bem-sucedido
        setShowTurnstile(false);
        setTurnstileToken(undefined);
      }
    } catch (error) {
      console.error("Erro ao reenviar o email:", error);
      toast.error("Ocorreu um erro ao tentar reenviar o link");
    } finally {
      setLoading(false);
    }
  }

  // Handler para o token do Turnstile
  const handleTurnstileToken = (token: string | undefined) => {
    setTurnstileToken(token);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Link enviado!</CardTitle>
        <CardDescription>
          Enviamos um link de acesso para {emailMasked || "seu email"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="text-sm text-muted-foreground">
            <p>Verifique sua caixa de entrada e spam pelo link de acesso.</p>
            <p className="mt-2">Este link é válido por 24 horas.</p>
          </div>

          {showTurnstile && (
            <div className="mt-4">
              <TurnstileWidget onTokenChange={handleTurnstileToken} />
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter>
        {!showTurnstile ? (
          <Button
            onClick={handleResendButtonClick}
            variant="outline"
            className="w-full"
            disabled={loading}
          >
            <LuMail className="mr-2" />
            Reenviar Link
          </Button>
        ) : (
          <Button
            onClick={handleResendEmail}
            variant="outline"
            className="w-full"
            disabled={loading || !turnstileToken}
          >
            {loading ? (
              <>
                <LuLoader className="animate-spin mr-2" />
                Reenviando...
              </>
            ) : (
              <>
                <LuMail className="mr-2" />
                Confirmar Reenvio
              </>
            )}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}

// Função para mascarar o email (ex: j***@exemplo.com)
function maskEmail(email: string): string {
  if (!email) return "";

  try {
    const [username, domain] = email.split("@");
    if (!username || !domain) return email;

    // Deixa o primeiro caractere visível e mascara o resto
    const maskedUsername = username.charAt(0) + "***";
    return `${maskedUsername}@${domain}`;
  } catch (error) {
    console.error("Erro ao mascarar email:", error);
    return email;
  }
}
