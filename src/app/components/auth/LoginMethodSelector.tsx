"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  LuLoader,
  LuMail,
  LuShield,
  LuArrowLeft,
  LuUserPlus,
} from "react-icons/lu";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import {
  formatAuthError,
  isUserNotFoundError,
  isSignUpDisabledError,
} from "@/lib/auth-errors";

interface LoginMethodSelectorProps {
  email: string;
  onBack: () => void;
}

export default function LoginMethodSelector({
  email,
  onBack,
}: LoginMethodSelectorProps) {
  const [loading, setLoading] = useState<"magic-link" | "otp" | null>(null);
  const [showSignUpOption, setShowSignUpOption] = useState(false);
  const router = useRouter();

  const handleMagicLink = async () => {
    setLoading("magic-link");
    try {
      const { data, error } = await authClient.signIn.magicLink({
        email,
        callbackURL: "/home",
      });

      if (error) {
        const formattedError = formatAuthError(error);

        if (isUserNotFoundError(error) || isSignUpDisabledError(error)) {
          setShowSignUpOption(true);
          toast.error(
            "Esta conta não existe. Você precisa criar uma conta primeiro."
          );
        } else {
          toast.error(formattedError);
        }
        return;
      }

      toast.success("Magic link enviado para seu email!");
      router.push(`/auth/verify-magic-link?email=${encodeURIComponent(email)}`);
    } catch (error) {
      console.error("Erro ao enviar magic link:", error);
      toast.error("Erro ao enviar magic link");
    } finally {
      setLoading(null);
    }
  };

  const handleOTP = async () => {
    setLoading("otp");
    try {
      const { data, error } = await authClient.emailOtp.sendVerificationOtp({
        email,
        type: "sign-in",
      });

      if (error) {
        const formattedError = formatAuthError(error);

        if (isUserNotFoundError(error) || isSignUpDisabledError(error)) {
          setShowSignUpOption(true);
          toast.error(
            "Esta conta não existe. Você precisa criar uma conta primeiro."
          );
        } else {
          toast.error(formattedError);
        }
        return;
      }

      toast.success("Código OTP enviado para seu email!");
      router.push(`/auth/verify-otp?email=${encodeURIComponent(email)}`);
    } catch (error) {
      console.error("Erro ao enviar OTP:", error);
      toast.error("Erro ao enviar código OTP");
    } finally {
      setLoading(null);
    }
  };

  const handleCreateAccount = () => {
    router.push(`/sign-up?email=${encodeURIComponent(email)}`);
  };

  return (
    <div className="flex flex-col space-y-6">
      <div className="text-center space-y-2">
        <h3 className="text-lg font-semibold">Escolha como deseja entrar</h3>
        <p className="text-sm text-muted-foreground">
          Enviando para: <span className="font-medium">{email}</span>
        </p>
      </div>

      {showSignUpOption ? (
        <div className="space-y-4">
          <div className="text-center p-4 bg-orange-50 border border-orange-200 rounded-lg">
            <p className="text-sm text-orange-800 mb-3">
              Esta conta não existe. Você precisa criar uma conta primeiro.
            </p>
            <Button
              onClick={handleCreateAccount}
              className="w-full"
              variant="default"
            >
              <LuUserPlus className="mr-2 h-4 w-4" />
              Criar conta com este email
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <Button
            onClick={handleMagicLink}
            variant="outline"
            className="w-full h-16 flex flex-col items-center justify-center space-y-1"
            disabled={loading !== null}
          >
            {loading === "magic-link" ? (
              <>
                <LuLoader className="animate-spin h-5 w-5" />
                <span className="text-sm">Enviando...</span>
              </>
            ) : (
              <>
                <LuMail className="h-5 w-5" />
                <span className="font-medium">Link Mágico</span>
                <span className="text-xs text-muted-foreground">
                  Receba um link para fazer login
                </span>
              </>
            )}
          </Button>

          <Button
            onClick={handleOTP}
            variant="outline"
            className="w-full h-16 flex flex-col items-center justify-center space-y-1"
            disabled={loading !== null}
          >
            {loading === "otp" ? (
              <>
                <LuLoader className="animate-spin h-5 w-5" />
                <span className="text-sm">Enviando...</span>
              </>
            ) : (
              <>
                <LuShield className="h-5 w-5" />
                <span className="font-medium">Código OTP</span>
                <span className="text-xs text-muted-foreground">
                  Receba um código de 6 dígitos
                </span>
              </>
            )}
          </Button>
        </div>
      )}

      <Button
        onClick={onBack}
        variant="ghost"
        className="w-full"
        disabled={loading !== null}
      >
        <LuArrowLeft className="mr-2 h-4 w-4" />
        Voltar
      </Button>
    </div>
  );
}
