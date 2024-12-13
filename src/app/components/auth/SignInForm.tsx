"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { signInAction, signInWithProviderAction } from "@/app/actions";
import { Provider } from "@supabase/supabase-js";
import { EyeIcon, EyeOffIcon, Loader2, LogIn } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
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
import { toast } from "react-hot-toast";

const signInSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres"),
});

type SignInFormValues = z.infer<typeof signInSchema>;

type SupportedProvider = "google";

export default function SignInForm() {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const form = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: SignInFormValues) {
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(values).forEach(([key, value]) => {
        formData.append(key, value);
      });

      const result = await signInAction(formData);
      console.log("Resultado do login:", result);

      if (result?.error) {
        const errorMessage = getErrorMessage(result.error);
        console.error("Erro de login:", result.error);

        toast.error(errorMessage, {
          duration: 7000,
          position: "top-right",
        });
      } else if (result?.success) {
        toast.success(result.message, {
          duration: 5000,
          position: "top-right",
        });
        router.push(`/check-email?email=${encodeURIComponent(values.email)}`);
      }
    } catch (error) {
      console.error("Erro durante login:", error);
      toast.error(
        "Ocorreu um erro ao tentar fazer login. Por favor, tente novamente.",
        {
          duration: 5000,
          position: "top-left",
        }
      );
    } finally {
      setLoading(false);
    }
  }

  function getErrorMessage(error: string): string {
    switch (error) {
      case "Invalid login credentials":
        return "Email ou senha incorretos. Por favor, verifique suas credenciais.";
      case "Email not confirmed":
        return "Sua conta ainda não foi confirmada. Por favor, verifique seu email e clique no link de confirmação.";
      case "Invalid email format":
        return "O formato do email inserido é inválido. Por favor, use um email válido.";
      case "Password should be at least 6 characters":
        return "A senha deve ter pelo menos 6 caracteres.";
      case "Rate limit exceeded":
        return "Muitas tentativas de login. Por favor, aguarde alguns minutos antes de tentar novamente.";
      case "User not found":
        return "Não encontramos uma conta com este email. Verifique o email ou crie uma nova conta.";
      case "Invalid password":
        return "Senha incorreta. Tente novamente ou clique em 'Esqueceu sua senha?' para redefinir.";
      default:
        console.error("Erro não mapeado:", error);
        return "Ocorreu um erro ao fazer login. Por favor, tente novamente.";
    }
  }

  async function handleSocialLogin(provider: SupportedProvider) {
    setLoading(true);
    try {
      const result = await signInWithProviderAction(provider as Provider);
  
      if (result?.error) {
        toast.error("Você ainda não tem uma conta. Por favor, crie uma conta primeiro.", {
          duration: 5000,
          position: "top-right",
        });
      } else if (result?.url) {
        window.location.href = result.url;
      }
    } catch {
      toast.error("Ocorreu um erro inesperado", {
        duration: 5000,
        position: "top-right",
      });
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
        {loading ? (
          <Button disabled className="w-full h-11" variant="loadingButton">
            <Loader2 className="animate-spin mr-2" />
            Entrando...
          </Button>
        ) : (
          <Button
            type="button"
            variant="googleLoginButton"
            className="w-full h-11"
            onClick={() => handleSocialLogin("google")}
            disabled={loading}
          >
            <FcGoogle className="mr-2" />
            Continue com o Google
          </Button>
        )}

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <Separator className="w-full" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-[#F3F4F4] px-2 text-muted-foreground">
              Ou continue com
            </span>
          </div>
        </div>

        <div className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input {...field} type="email" className="h-11" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Senha</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      {...field}
                      type={showPassword ? "text" : "password"}
                      className="h-11 pr-10"
                    />
                    <div
                      role="button"
                      tabIndex={0}
                      className="absolute right-0 top-0 h-11 w-2 flex items-center justify-center cursor-pointer hover:text-neutral-700"
                      onClick={() => setShowPassword(!showPassword)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          setShowPassword(!showPassword);
                        }
                      }}
                    >
                      {showPassword ? (
                        <EyeOffIcon className="h-4 w-4" />
                      ) : (
                        <EyeIcon className="h-4 w-4" />
                      )}
                    </div>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex items-center justify-end">
          <Link
            href="/forgot-password"
            className="text-sm text-primary hover:underline"
          >
            Esqueceu sua senha?
          </Link>
        </div>

        <Button type="submit" className="w-full h-11" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="animate-spin mr-2" />
              Entrando...
            </>
          ) : (
            <>
              <LogIn className="mr-2" />
              Entrar
            </>
          )}
        </Button>
      </form>
    </Form>
  );
}
