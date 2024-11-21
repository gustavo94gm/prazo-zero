"use client";

import { useState, useRef } from "react";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { InputMask } from "primereact/inputmask";
import { Toast } from "primereact/toast";
import { signUpAction } from "@/app/actions";
import { signInWithProviderAction } from "@/app/actions";
import { Provider } from "@supabase/supabase-js";

interface SignUpResult {
  error?: string;
  success?: boolean;
  message?: string;
}

type SupportedProvider = "google";

export default function SignUpForm() {
  const [loading, setLoading] = useState(false);
  const toast = useRef<Toast>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    try {
      const result = (await signUpAction(formData)) as SignUpResult;

      if (result?.error) {
        toast.current?.show({
          severity: "error",
          summary: "Erro",
          detail: result.error,
        });
      } else if (result?.success) {
        const email = formData.get("email");
        window.location.href = `/check-email?email=${email}`;
      }
    } catch {
      toast.current?.show({
        severity: "error",
        summary: "Erro",
        detail: "Ocorreu um erro ao criar sua conta",
      });
    } finally {
      setLoading(false);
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
            <div className="w-full border-t border-gray-200" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-[#F3F4F4] text-gray-500">OU</span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex flex-col gap-2">
            <label htmlFor="name" className="text-sm font-medium text-gray-700">
              Nome Completo
            </label>
            <InputText
              id="name"
              name="name"
              type="text"
              required
              className="w-full py-3"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="phone"
              className="text-sm font-medium text-gray-700"
            >
              Telefone
            </label>
            <InputMask
              id="phone"
              name="phone"
              mask="(99) 99999-9999"
              placeholder="(XX) 9XXXX-XXXX"
              required
              className="w-full py-3"
            />
          </div>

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
            <small className="text-gray-500 text-xs">
              A senha deve ter pelo menos 6 caracteres
            </small>
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="confirmPassword"
              className="text-sm font-medium text-gray-700"
            >
              Confirmar Senha
            </label>
            <div className="relative">
              <InputText
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                required
                className="w-full py-3 pr-10"
              />
              <button
                type="button"
                className="absolute pr-2 right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                <i
                  className={`pi ${
                    showConfirmPassword ? "pi-eye-slash" : "pi-eye"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        <Button
          type="submit"
          loading={loading}
          disabled={loading}
          className="w-full flex items-center justify-center bg-primary hover:bg-primary-600 py-3 mt-6"
        >
          <i className="pi pi-user-plus mr-2" />
          <span>Criar Conta</span>
        </Button>
      </form>
    </>
  );
}
