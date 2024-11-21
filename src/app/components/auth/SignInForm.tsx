"use client";

import { useState, useRef } from "react";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { Password } from "primereact/password";
import { signInAction } from "@/app/actions";
import Link from "next/link";
import { Toast } from "primereact/toast";
import { signInWithProviderAction } from "@/app/actions";
import { Provider } from "@supabase/supabase-js";
import MotionWrapper from "../MotionWrapper";

interface SignInResult {
  error?: string;
  success?: boolean;
  message?: string;
}

type SupportedProvider = "google" | "microsoft";

export default function SignInForm() {
  const [loading, setLoading] = useState(false);
  const toast = useRef<Toast>(null);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    try {
      const result = (await signInAction(formData)) as SignInResult;

      if (result?.error) {
        const errorMessage = getErrorMessage(result.error);
        toast.current?.show({
          severity: "error",
          summary: "Erro ao fazer login",
          detail: errorMessage,
          life: 5000,
        });
      } else if (result?.success) {
        const email = formData.get("email");
        window.location.href = `/check-email?email=${email}`;
      }
    } catch {
      toast.current?.show({
        severity: "error",
        summary: "Erro",
        detail: "Ocorreu um erro inesperado ao tentar fazer login",
        life: 5000,
      });
    } finally {
      setLoading(false);
    }
  }

  function getErrorMessage(error: string): string {
    switch (error) {
      case "Invalid login credentials":
        return "Email ou senha incorretos";
      case "Email not confirmed":
        return "Por favor, confirme seu email antes de fazer login";
      case "Invalid email format":
        return "Formato de email inválido";
      case "Password should be at least 6 characters":
        return "A senha deve ter pelo menos 6 caracteres";
      case "Rate limit exceeded":
        return "Muitas tentativas de login. Por favor, aguarde alguns minutos";
      case "User not found":
        return "Usuário não encontrado";
      case "Invalid password":
        return "Senha incorreta";
      default:
        return "Erro ao fazer login. Tente novamente.";
    }
  }

  async function handleSocialLogin(provider: SupportedProvider) {
    setLoading(true);
    try {
      const result = await signInWithProviderAction(provider as Provider);

      if (result?.error) {
        toast.current?.show({
          severity: "error",
          summary: "Erro ao fazer login",
          detail: result.error,
          life: 5000,
        });
      } else if (result?.url) {
        window.location.href = result.url;
      }
    } catch {
      toast.current?.show({
        severity: "error",
        summary: "Erro",
        detail: "Ocorreu um erro inesperado",
        life: 5000,
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Toast ref={toast} />
      <form action={handleSubmit} className="flex flex-col gap-6">
        <div className="grid grid-cols-1 gap-4">
          <Button
            type="button"
            severity="secondary"
            className="p-button-outlined flex items-center justify-center gap-2 py-3"
            onClick={() => handleSocialLogin("google")}
            disabled={loading}
          >
            <i className="pi pi-google" />
            <span>Sign in with Google</span>
          </Button>

          <Button
            type="button"
            severity="secondary"
            className="p-button-outlined flex items-center justify-center gap-2 py-3"
            onClick={() => handleSocialLogin("microsoft")}
            disabled={loading}
          >
            <i className="pi pi-microsoft" />
            <span>Sign in with Microsoft</span>
          </Button>
        </div>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">OR</span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="email"
              className="text-sm font-medium text-gray-700"
            >
              Email
            </label>
            <InputText
              id="email"
              name="email"
              type="email"
              required
              className="w-full py-3"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="password"
              className="text-sm font-medium text-gray-700"
            >
              Password
            </label>
            <Password
              id="password"
              name="password"
              required
              toggleMask
              feedback={false}
              className="w-full"
              inputClassName="w-full py-3"
            />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <Link
            href="/forgot-password"
            className="text-sm text-primary-600 hover:text-primary-500"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          loading={loading}
          className="w-full bg-primary-600 hover:bg-primary-700 py-3 text-base"
        >
          Sign In
        </Button>
      </form>
    </>
  );
}
