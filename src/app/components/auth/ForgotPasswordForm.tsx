"use client";

import { useState, useRef } from "react";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";
import { createClient } from "@/app/lib/supabase/client";

export default function ForgotPasswordForm() {
  const [loading, setLoading] = useState(false);
  const toast = useRef<Toast>(null);
  const supabase = createClient();

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    const email = formData.get("email") as string;

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/update-password`,
      });

      if (error) {
        toast.current?.show({
          severity: "error",
          summary: "Erro",
          detail: "Erro ao enviar email de redefinição",
        });
      } else {
        toast.current?.show({
          severity: "success",
          summary: "Sucesso",
          detail: "Email de redefinição enviado com sucesso",
        });
      }
    } catch (err: unknown) {
      console.error('Error resetting password:', err);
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
          <label htmlFor="email">Email</label>
          <InputText
            id="email"
            name="email"
            type="email"
            required
            className="w-full"
          />
        </div>
        <Button type="submit" className="flex items-center justify-center bg-[#0b825a]" loading={loading}>
          Enviar Email de Redefinição
        </Button>
      </form>
    </>
  );
}