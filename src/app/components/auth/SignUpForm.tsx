"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { signUpAction, signInWithProviderAction } from "@/app/actions";
import { Provider } from "@supabase/supabase-js";
import { EyeIcon, EyeOffIcon, Loader2, UserPlus } from "lucide-react";
import { PiEye, PiEyeClosed } from "react-icons/pi";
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

const signUpSchema = z
  .object({
    name: z.string().min(3, "Nome deve ter pelo menos 3 caracteres"),
    email: z.string().email("Email inválido"),
    password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não coincidem",
    path: ["confirmPassword"],
  });

type SignUpFormValues = z.infer<typeof signUpSchema>;

type SupportedProvider = "google";

export default function SignUpForm() {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const router = useRouter();

  const form = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: SignUpFormValues) {
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(values).forEach(([key, value]) => {
        formData.append(key, value);
      });

      const result = await signUpAction(formData);

      if (result?.error) {
        toast.error(result.error);
      } else if (result?.success) {
        toast.success("Verifique seu email para ativar sua conta.");

        // Usar router.push ao invés de window.location
        router.push(`/check-email?email=${encodeURIComponent(values.email)}`);
      }
    } catch (error) {
      console.error("Erro durante o cadastro:", error);
      toast.error("Ocorreu um erro ao criar sua conta");
    } finally {
      setLoading(false);
    }
  }

  async function handleSocialLogin(provider: SupportedProvider) {
    setLoading(true);
    try {
      const result = await signInWithProviderAction(provider as Provider);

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
          disabled={loading}
        >
          {loading ? (
            <Loader2 className="mr-2 animate-spin" />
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
            <span className="bg-[#F3F4F4] px-2 text-muted-foreground">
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
                  <Input {...field} className="h-11" />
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
                        <PiEyeClosed className="h-4 w-4" />
                      ) : (
                        <PiEye className="h-4 w-4" />
                      )}
                    </div>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Confirmar Senha</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      {...field}
                      type={showConfirmPassword ? "text" : "password"}
                      className="h-11 pr-10"
                    />
                    <div
                      role="button"
                      tabIndex={0}
                      className="absolute right-0 top-0 h-11 w-2 flex items-center justify-center cursor-pointer hover:text-neutral-700"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          setShowConfirmPassword(!showConfirmPassword);
                        }
                      }}
                    >
                      {showConfirmPassword ? (
                        <PiEyeClosed className="h-4 w-4" />
                      ) : (
                        <PiEye className="h-4 w-4" />
                      )}
                    </div>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" className="w-full h-11" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="animate-spin mr-2" />
                Criando conta...
              </>
            ) : (
              <>
                <UserPlus className="mr-2" />
                Criar Conta
              </>
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
