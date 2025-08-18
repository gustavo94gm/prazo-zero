import { useSearchParams, useNavigate } from "react-router-dom";
import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { LuMail, LuLoader, LuCheck, LuX, LuArrowLeft } from "react-icons/lu";
import * as Typography from "@/components/Typography";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import authClient from "@/lib/auth-config";

export default function VerifyMagicLinkPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<"waiting" | "success" | "error">(
    "waiting"
  );
  const email = searchParams.get("email") || "";

  const verifyMagicLink = useCallback(
    async (token: string) => {
      setLoading(true);
      try {
        const response = await authClient.verifyMagicLink(token);
        
        if (response.success) {
          setStatus("success");
          toast.success("Login realizado com sucesso!");

          // Redirect after a brief delay
          setTimeout(() => {
            // In real app, redirect to dashboard
            console.log("Would redirect to dashboard");
          }, 1500);
        } else {
          setStatus("error");
          toast.error(response.error || "Erro ao verificar o link");
        }
      } catch (error) {
        console.error("Erro ao verificar magic link:", error);
        setStatus("error");
        toast.error("Erro ao verificar o link");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    // Check if there's a token in URL (when user clicks magic link)
    const token = searchParams.get("token");
    if (token) {
      verifyMagicLink(token);
    }
  }, [searchParams, verifyMagicLink]);

  const resendMagicLink = async () => {
    if (!email) {
      toast.error("Email não encontrado");
      return;
    }

    setLoading(true);
    try {
      const response = await authClient.sendMagicLink({ email });
      
      if (response.success) {
        toast.success("Novo magic link enviado para seu email!");
      } else {
        toast.error(response.error || "Erro ao reenviar magic link");
      }
    } catch (error) {
      console.error("Erro ao reenviar magic link:", error);
      toast.error("Erro ao reenviar magic link");
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    navigate("/sign-in");
  };

  const renderContent = () => {
    if (status === "success") {
      return (
        <div className="text-center space-y-6">
          <div className="flex justify-center">
            <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center">
              <LuCheck className="h-8 w-8 text-green-500" />
            </div>
          </div>
          <Typography.H2 className="text-2xl font-bold text-gray-900">
            Login realizado com sucesso!
          </Typography.H2>
          <Typography.P className="text-gray-600">
            Você será redirecionado em alguns segundos...
          </Typography.P>
        </div>
      );
    }

    if (status === "error") {
      return (
        <div className="text-center space-y-6">
          <div className="flex justify-center">
            <div className="h-16 w-16 bg-red-100 rounded-full flex items-center justify-center">
              <LuX className="h-8 w-8 text-red-500" />
            </div>
          </div>
          <Typography.H2 className="text-2xl font-bold text-gray-900">
            Link inválido ou expirado
          </Typography.H2>
          <Typography.P className="text-gray-600">
            O link que você clicou pode ter expirado ou já foi usado.
          </Typography.P>
          <div className="space-y-3">
            <Button
              onClick={resendMagicLink}
              variant="entrarButton"
              className="w-full"
              disabled={loading || !email}
            >
              {loading ? (
                <>
                  <LuLoader className="animate-spin mr-2" />
                  Enviando...
                </>
              ) : (
                <>
                  <LuMail className="mr-2" />
                  Enviar novo link
                </>
              )}
            </Button>
            <Button onClick={goBack} variant="outline" className="w-full">
              <LuArrowLeft className="mr-2" />
              Voltar ao login
            </Button>
          </div>
        </div>
      );
    }

    return (
      <div className="text-center space-y-6">
        <div className="flex justify-center">
          <LuMail className="h-16 w-16 text-[#007a55]" />
        </div>
        <Typography.H2 className="text-2xl font-bold text-gray-900">
          Verifique seu email
        </Typography.H2>
        <Typography.P className="text-gray-600">
          Enviamos um link mágico para{" "}
          <span className="font-medium">{email}</span>. Clique no link para fazer
          login automaticamente.
        </Typography.P>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left">
          <Typography.P className="text-sm text-blue-800">
            <strong>Dica:</strong> Verifique também sua pasta de spam caso não
            encontre o email.
          </Typography.P>
        </div>

        <div className="space-y-3">
          <Button
            onClick={resendMagicLink}
            variant="outline"
            className="w-full"
            disabled={loading || !email}
          >
            {loading ? (
              <>
                <LuLoader className="animate-spin mr-2" />
                Enviando...
              </>
            ) : (
              <>
                <LuMail className="mr-2" />
                Reenviar link
              </>
            )}
          </Button>
          <Button onClick={goBack} variant="ghost" className="w-full">
            <LuArrowLeft className="mr-2" />
            Voltar ao login
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#E8ECED] flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-white shadow-lg">
        <CardContent className="p-8">
          {renderContent()}
        </CardContent>
      </Card>
    </div>
  );
}
