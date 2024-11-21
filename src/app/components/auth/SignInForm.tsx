"use client";

import { useState, useRef } from "react";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { signInAction } from "@/app/actions";
import Link from "next/link";
import { Toast } from "primereact/toast";
import { signInWithProviderAction } from "@/app/actions";
import { Provider } from "@supabase/supabase-js";

interface SignInResult {
  error?: string;
  success?: boolean;
  message?: string;
}

type SupportedProvider = "google";

export default function SignInForm() {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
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
      <form action={handleSubmit} className="flex flex-col">
        <div className="flex flex-col gap-2">
          <Button
            type="button"
            severity="secondary"
            className="p-button-outlined flex items-center justify-center gap-2 py-3"
            onClick={() => handleSocialLogin("google")}
            disabled={loading}
            loading={loading}
          >
            {!loading && <i className="pi pi-google" />}
            <span>Continue com o Google</span>
          </Button>
        </div>

        <div className="relative my-5">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-400" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-[#F3F4F4] text-gray-500">OU</span>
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
              Senha
            </label>
            <div className="relative">
              <InputText
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                className="w-full py-3 pr-10"
              />
              <button
                type="button"
                className="absolute pr-2 right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                onClick={() => setShowPassword(!showPassword)}
              >
                <i
                  className={`pi ${showPassword ? "pi-eye-slash" : "pi-eye"}`}
                />
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between ml-auto py-5">
          <Link
            href="/forgot-password"
            className="text-sm text-primary-600 hover:text-primary-500"
          >
            Esqueceu sua senha?
          </Link>
        </div>

        <Button
          type="submit"
          loading={loading}
          disabled={loading}
          className="w-full flex items-center justify-center bg-primary-600 hover:bg-primary-700 py-3"
        >
          <i className="pi pi-sign-in mr-2" />
          <span>Entrar</span>
        </Button>
      </form>
    </>
  );
}
