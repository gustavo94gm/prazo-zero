"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LuLoader, LuMail, LuArrowRight } from "react-icons/lu";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { TurnstileWidget } from "./TurnstileWidget";
import { useTurnstile } from "@/app/providers/TurnstileProvider";

const emailSchema = z.object({
  email: z.string().email("Email inválido"),
});

type EmailFormValues = z.infer<typeof emailSchema>;

interface EmailLoginFormProps {
  onEmailSubmitted: (email: string) => void;
}

export default function EmailLoginForm({
  onEmailSubmitted,
}: EmailLoginFormProps) {
  const [loading, setLoading] = useState(false);
  const { isVerified, token } = useTurnstile();

  const form = useForm<EmailFormValues>({
    resolver: zodResolver(emailSchema),
    defaultValues: {
      email: "",
    },
  });

  const handleTurnstileToken = (token: string | undefined) => {
    if (token) {
      toast.success("Verificação concluída com sucesso!", {
        position: "top-right",
      });
    }
  };

  async function onSubmit(values: EmailFormValues) {
    if (!isVerified || !token) {
      toast.error("Por favor, complete a verificação de segurança primeiro");
      return;
    }

    setLoading(true);
    try {
      // Aqui apenas validamos o email e passamos para o próximo passo
      onEmailSubmitted(values.email);
    } catch (error) {
      console.error("Erro:", error);
      toast.error("Ocorreu um erro inesperado");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-col space-y-6"
      >
        <div className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    className="h-11"
                    type="email"
                    placeholder="Digite seu email"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Componente Turnstile */}
          <TurnstileWidget
            onTokenChange={handleTurnstileToken}
            className="mt-4"
          />

          <Button
            type="submit"
            variant="entrarButton"
            className="w-full h-11"
            disabled={loading || !isVerified}
          >
            {loading ? (
              <>
                <LuLoader className="animate-spin mr-2" />
                Validando...
              </>
            ) : (
              <>
                <LuArrowRight className="mr-2" />
                Continuar
              </>
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
