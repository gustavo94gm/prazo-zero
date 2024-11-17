"use client";

import { useState, useRef } from "react";
import { Password } from "primereact/password";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";
import { createClient } from "@/app/lib/supabase/client";

export default function ResetPasswordForm() {
  const [loading, setLoading] = useState(false);
  const toast = useRef<Toast>(null);
  const supabase = createClient();

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    const password = formData.get("password") as string;

    try {
      const { error } = await supabase.auth.updateUser({
        password: password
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
          <label htmlFor="password">Nova Senha</label>
          <Password
            id="password"
            name="password"
            required
            toggleMask
            feedback
            className="w-full"
          />
        </div>
        <Button type="submit" loading={loading}>
          Atualizar Senha
        </Button>
      </form>
    </>
  );
}