"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { signUpAction, signInWithProviderAction } from "@/app/actions";
import { Provider } from "@supabase/supabase-js";
import { LuLoader, LuMail } from "react-icons/lu";
import { Separator } from "@/components/ui/separator";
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
import { FcGoogle } from "react-icons/fc";
import toast from "react-hot-toast";
import { TurnstileWidget } from "./TurnstileWidget";
import { useTurnstile } from "@/app/providers/TurnstileProvider";
import { createEmailParam } from "@/app/lib/params";

const signUpSchema = z.object({
  name: z.string().min(3, "O seu nome deve ter pelo menos 3 caracteres"),
  email: z.string().email("Email inválido"),
  turnstileToken: z.string().optional(),
});

type SignUpFormValues = z.infer<typeof signUpSchema>;

type SupportedProvider = "google";

export default function SignUpForm() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { isVerified, token } = useTurnstile();

  const form = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: "",
      email: "",
      turnstileToken: undefined,
    },
  });

  // Handler para atualizar o token do Turnstile no formulário
  const handleTurnstileToken = (token: string | undefined) => {
    form.setValue("turnstileToken", token);
    if (token) {
      toast.success("Verificação concluída com sucesso!", {
        position: "top-right",
      });
    }
  };

  async function onSubmit(values: SignUpFormValues) {
    if (!isVerified || !token) {
      toast.error("Por favor, complete a verificação de segurança primeiro");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", values.name);
      formData.append("email", values.email);
      formData.append("turnstileToken", token);

      const result = await signUpAction(formData);

      if (result?.error) {
        toast.error(result.error);
      } else if (result?.success) {
        toast.success(
          result.message || "Verifique seu email para acessar sua conta."
        );

        // Redirecionar para a página de verificação de email usando o serializador
        const encodedEmail = createEmailParam.encode(values.email);
        router.push(`/check-email?e=${encodedEmail}`);
      }
    } catch (error) {
      console.error("Erro durante o cadastro:", error);
      toast.error("Ocorreu um erro ao criar sua conta");
    } finally {
      setLoading(false);
    }
  }

  async function handleSocialLogin(provider: SupportedProvider) {
    if (!isVerified || !token) {
      toast.error("Por favor, complete a verificação de segurança primeiro");
      return;
    }

    setLoading(true);
    try {
      const result = await signInWithProviderAction(
        provider as Provider,
        token
      );

      if (result?.error) {
        toast.error(result.error);
      } else if (result?.url) {
        window.location.href = result.url;
      }
    } catch {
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
        <Button
          type="button"
          variant="googleLoginButton"
          className="w-full h-11"
          onClick={() => handleSocialLogin("google")}
          disabled={loading || !isVerified}
        >
          {loading ? (
            <LuLoader className="mr-2 animate-spin" />
          ) : (
            <FcGoogle className="mr-2" />
          )}
          Continue com o Google
        </Button>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <Separator className="w-full" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-[#E8ECED] px-2 text-muted-foreground">
              Ou crie sua conta
            </span>
          </div>
        </div>

        <div className="space-y-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nome Completo</FormLabel>
                <FormControl>
                  <Input {...field} className="h-11" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input {...field} className="h-11" type="email" />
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

          <div className="text-sm text-muted-foreground mt-2">
            Você receberá um link de acesso no seu email para completar o
            cadastro.
          </div>

          <Button
            type="submit"
            variant="entrarButton"
            className="w-full h-11"
            disabled={loading || !isVerified}
          >
            {loading ? (
              <>
                <LuLoader className="animate-spin mr-2" />
                Enviando link...
              </>
            ) : (
              <>
                <LuMail className="mr-2" />
                Receber Link de Acesso
              </>
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
