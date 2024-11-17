"use client";

import { useState } from "react";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { Password } from "primereact/password";
import { Toast } from "primereact/toast";
import { useRef } from "react";
import Link from "next/link";
import { signUpAction } from "@/app/actions";

interface SignUpResult {
    error?: string;
    success?: boolean;
    message?: string;
  }

export default function SignUpForm() {
  const [loading, setLoading] = useState(false);
  const toast = useRef<Toast>(null);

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

  return (
    <>
      <Toast ref={toast} />
      <form
        action={handleSubmit}
        className="flex flex-col gap-4 w-full max-w-md"
      >
        <div className="flex flex-col gap-2">
          <label htmlFor="name">Nome Completo</label>
          <InputText
            id="name"
            name="name"
            required
            className="p-inputtext-sm"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="email">Email</label>
          <InputText
            id="email"
            name="email"
            type="email"
            required
            className="p-inputtext-sm"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="password">Senha</label>
          <Password
            id="password"
            name="password"
            required
            toggleMask
            className="p-inputtext-sm"
            promptLabel="Digite sua senha"
            weakLabel="Fraca"
            mediumLabel="Média"
            strongLabel="Forte"
            feedback
          />
          <small className="text-gray-500">
            A senha deve ter pelo menos 6 caracteres
          </small>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="confirmPassword">Confirmar Senha</label>
          <Password
            id="confirmPassword"
            name="confirmPassword"
            required
            toggleMask
            feedback={false}
            className="p-inputtext-sm"
          />
        </div>

        <Button type="submit" loading={loading} className="w-full">
          Criar Conta
        </Button>

        <div className="text-center">
          <span>Já tem uma conta? </span>
          <Link href="/sign-in" className="text-primary hover:underline">
            Faça login
          </Link>
        </div>
      </form>
    </>
  );
}
