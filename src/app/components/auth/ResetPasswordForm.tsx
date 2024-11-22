"use client";

import { useState, useRef } from "react";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";
import { createClient } from "@/app/lib/supabase/client";

export default function ResetPasswordForm() {
  const [loading, setLoading] = useState(false);
  const toast = useRef<Toast>(null);
  const supabase = createClient();
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    const password = formData.get("password") as string;

    try {
      const { error } = await supabase.auth.updateUser({
        password: password,
      });

      if (error) {
        toast.current?.show({
          severity: "error",
          summary: "Erro",
          detail: "Erro ao atualizar senha",
        });
      } else {
        toast.current?.show({
          severity: "success",
          summary: "Sucesso",
          detail: "Senha atualizada com sucesso",
        });
      }
    } catch {
      toast.current?.show({
        severity: "error",
        summary: "Erro",
        detail: "Erro ao processar solicitação",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Toast ref={toast} />
      <form action={handleSubmit} className="flex flex-col gap-4">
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
              <i className={`pi ${showPassword ? "pi-eye-slash" : "pi-eye"}`} />
            </button>
          </div>
        </div>
        <Button type="submit" loading={loading}>
          Atualizar Senha
        </Button>
      </form>
    </>
  );
}
