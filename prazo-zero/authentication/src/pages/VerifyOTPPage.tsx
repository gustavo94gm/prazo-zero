import { useSearchParams, useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LuShield, LuLoader, LuCheck, LuX, LuArrowLeft } from "react-icons/lu";
import * as Typography from "@/components/Typography";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import authClient from "@/lib/auth-config";

export default function VerifyOTPPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [otp, setOTP] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [status, setStatus] = useState<"input" | "success" | "error">("input");
  const [countdown, setCountdown] = useState(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const email = searchParams.get("email") || "";

  // Countdown for resend
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  // Focus on first input when component mounts
  useEffect(() => {
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  const handleOTPChange = (index: number, value: string) => {
    if (value.length > 1) return; // Only one digit per input

    const newOTP = [...otp];
    newOTP[index] = value;
    setOTP(newOTP);

    // Move to next input automatically
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedText = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    const newOTP = [...otp];

    for (let i = 0; i < 6; i++) {
      newOTP[i] = pastedText[i] || "";
    }

    setOTP(newOTP);

    // Focus on next empty input or last one
    const nextIndex = Math.min(pastedText.length, 5);
    inputRefs.current[nextIndex]?.focus();
  };

  const verifyOTP = async () => {
    const otpCode = otp.join("");
    if (otpCode.length !== 6) {
      toast.error("Digite todos os 6 dígitos do código");
      return;
    }

    setLoading(true);
    try {
      const response = await authClient.verifyOTP({ email, otp: otpCode });
      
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
        toast.error(response.error || "Erro ao verificar o código");
        setOTP(["", "", "", "", "", ""]);
        inputRefs.current[0]?.focus();
      }
    } catch (error) {
      console.error("Erro ao verificar OTP:", error);
      setStatus("error");
      toast.error("Erro ao verificar o código");
      setOTP(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const resendOTP = async () => {
    if (!email) {
      toast.error("Email não encontrado");
      return;
    }

    setResendLoading(true);
    try {
      const response = await authClient.sendOTP({ email });
      
      if (response.success) {
        toast.success("Novo código OTP enviado!");
        setCountdown(60); // 60 seconds cooldown
        setOTP(["", "", "", "", "", ""]);
        setStatus("input");
        inputRefs.current[0]?.focus();
      } else {
        toast.error(response.error || "Erro ao reenviar código");
      }
    } catch (error) {
      console.error("Erro ao reenviar OTP:", error);
      toast.error("Erro ao reenviar código");
    } finally {
      setResendLoading(false);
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

    return (
      <div className="text-center space-y-6">
        <div className="flex justify-center">
          <LuShield className="h-16 w-16 text-[#007a55]" />
        </div>

        <div className="space-y-2">
          <Typography.H2 className="text-2xl font-bold text-gray-900">
            Digite o código de verificação
          </Typography.H2>
          <Typography.P className="text-gray-600">
            Enviamos um código de 6 dígitos para{" "}
            <span className="font-medium">{email}</span>
          </Typography.P>
        </div>

        <div className="space-y-6">
          {/* OTP Inputs */}
          <div className="flex justify-center space-x-2">
            {otp.map((digit, index) => (
              <Input
                key={index}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) =>
                  handleOTPChange(index, e.target.value.replace(/\D/g, ""))
                }
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                className="w-12 h-12 text-center text-lg font-medium"
                disabled={loading}
              />
            ))}
          </div>

          {status === "error" && (
            <div className="flex items-center justify-center space-x-2 text-red-600">
              <LuX className="h-4 w-4" />
              <span className="text-sm">Código incorreto. Tente novamente.</span>
            </div>
          )}

          <Button
            onClick={verifyOTP}
            variant="entrarButton"
            className="w-full"
            disabled={loading || otp.some((digit) => !digit)}
          >
            {loading ? (
              <>
                <LuLoader className="animate-spin mr-2" />
                Verificando...
              </>
            ) : (
              "Verificar código"
            )}
          </Button>

          <div className="text-center">
            <Typography.P className="text-sm text-gray-600">
              Não recebeu o código?{" "}
              {countdown > 0 ? (
                <span className="text-gray-400">Reenviar em {countdown}s</span>
              ) : (
                <button
                  onClick={resendOTP}
                  disabled={resendLoading}
                  className="text-[#007a55] hover:underline font-medium"
                >
                  {resendLoading ? "Enviando..." : "Reenviar código"}
                </button>
              )}
            </Typography.P>
          </div>

          <Button
            onClick={goBack}
            variant="ghost"
            className="w-full"
            disabled={loading}
          >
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
