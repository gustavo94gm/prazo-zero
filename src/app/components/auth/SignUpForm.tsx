"use client";

import { useState } from "react";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { Password } from "primereact/password";
import { Toast } from "primereact/toast";
import { useRef } from "react";
import Link from "next/link";
import { signUpAction } from "@/app/actions";
import MotionWrapper from "../MotionWrapper";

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
      <form action={handleSubmit} className="flex flex-col gap-6 w-full">
        {["name", "email", "password", "confirmPassword"].map(
          (field, index) => (
            <MotionWrapper
              key={field}
              animation="slideLeft"
              className="flex flex-col gap-2"
            >
              <label
                htmlFor={field}
                className="text-sm font-medium text-gray-700"
              >
                {field === "name"
                  ? "Nome Completo"
                  : field === "email"
                  ? "Email"
                  : field === "password"
                  ? "Senha"
                  : "Confirmar Senha"}
              </label>
              {field.includes("password") ? (
                <Password
                  id={field}
                  name={field}
                  required
                  toggleMask
                  className="w-full"
                  feedback={field === "password"}
                  promptLabel="Digite sua senha"
                  weakLabel="Fraca"
                  mediumLabel="Média"
                  strongLabel="Forte"
                  inputClassName="w-full rounded-lg"
                  pt={{
                    root: { className: "w-full" },
                    input: {
                      className:
                        "w-full border-gray-300 focus:ring-primary focus:border-primary rounded-lg",
                    },
                    showIcon: { className: "right-[0.75rem] text-gray-500" },
                    hideIcon: { className: "right-[0.75rem] text-gray-500" },
                  }}
                />
              ) : (
                <InputText
                  id={field}
                  name={field}
                  type={field === "email" ? "email" : "text"}
                  required
                  className="transition-all duration-300 border-gray-300 focus:ring-primary focus:border-primary rounded-lg"
                />
              )}
              {field === "password" && (
                <small className="text-gray-500 text-xs">
                  A senha deve ter pelo menos 6 caracteres
                </small>
              )}
            </MotionWrapper>
          )
        )}
        <MotionWrapper animation="fadeIn">
          <Button
            type="submit"
            loading={loading}
            className="w-full bg-primary hover:bg-primary-600 transform transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] rounded-lg"
          >
            Criar Conta
          </Button>
        </MotionWrapper>
      </form>
    </>
  );
}
