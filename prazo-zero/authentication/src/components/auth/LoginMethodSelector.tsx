import { useState } from "react";
import { Button } from "@/components/ui/button";
import { LuMail, LuShield, LuArrowLeft, LuLoader } from "react-icons/lu";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import * as Typography from "@/components/Typography";
import authClient from "@/lib/auth-config";

interface LoginMethodSelectorProps {
  email: string;
  onBack: () => void;
}

export default function LoginMethodSelector({ email, onBack }: LoginMethodSelectorProps) {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleMagicLink = async () => {
    setLoading(true);
    try {
      const response = await authClient.sendMagicLink({ email });
      
      if (response.success) {
        toast.success("Magic link enviado para seu email!");
        navigate(`/verify-magic-link?email=${encodeURIComponent(email)}`);
      } else {
        toast.error(response.error || "Erro ao enviar magic link");
      }
    } catch (error) {
      console.error("Erro ao enviar magic link:", error);
      toast.error("Erro ao enviar magic link");
    } finally {
      setLoading(false);
    }
  };

  const handleOTP = async () => {
    setLoading(true);
    try {
      const response = await authClient.sendOTP({ email });
      
      if (response.success) {
        toast.success("Código OTP enviado para seu email!");
        navigate(`/verify-otp?email=${encodeURIComponent(email)}`);
      } else {
        toast.error(response.error || "Erro ao enviar OTP");
      }
    } catch (error) {
      console.error("Erro ao enviar OTP:", error);
      toast.error("Erro ao enviar OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2 mb-4">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <LuArrowLeft className="h-4 w-4" />
        </Button>
        <Typography.P className="text-sm text-muted-foreground">
          Escolha como entrar com <span className="font-medium">{email}</span>
        </Typography.P>
      </div>

      <div className="space-y-3">
        <Button
          variant="outline"
          className="w-full h-11 justify-start"
          onClick={handleMagicLink}
          disabled={loading}
        >
          {loading ? (
            <>
              <LuLoader className="mr-2 animate-spin" />
              Enviando...
            </>
          ) : (
            <>
              <LuMail className="mr-2" />
              Receber magic link por email
            </>
          )}
        </Button>

        <Button
          variant="outline"
          className="w-full h-11 justify-start"
          onClick={handleOTP}
          disabled={loading}
        >
          {loading ? (
            <>
              <LuLoader className="mr-2 animate-spin" />
              Enviando...
            </>
          ) : (
            <>
              <LuShield className="mr-2" />
              Receber código por email
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
