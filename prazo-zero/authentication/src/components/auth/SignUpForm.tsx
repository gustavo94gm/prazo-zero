import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { LuLoader, LuUser } from "react-icons/lu";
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
import { FcGoogle } from "react-icons/fc";
import { toast } from "sonner";
import { useSearchParams, useNavigate } from "react-router-dom";

const signUpSchema = z.object({
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  email: z.string().email("Email inválido"),
});

type SignUpFormValues = z.infer<typeof signUpSchema>;

type SupportedProvider = "google";

export default function SignUpForm() {
  const [loading, setLoading] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Get email from URL params
  const emailFromParams = searchParams.get("email") || "";

  const form = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: "",
      email: emailFromParams,
    },
  });

  // Update email when params change
  useEffect(() => {
    if (emailFromParams) {
      form.setValue("email", emailFromParams);
      toast.success(
        "Email preenchido automaticamente - agora basta adicionar seu nome!",
        {
          duration: 4000,
        }
      );
    }
  }, [emailFromParams, form]);

  async function onSubmit(values: SignUpFormValues) {
    setLoading(true);
    try {
      // Simulate account creation with email and name
      console.log("Creating account:", values);
      toast.success(
        "Conta criada com sucesso! Verifique seu email para confirmar."
      );

      // Redirect to email verification page
      navigate(`/verify-magic-link?email=${encodeURIComponent(values.email)}`);
    } catch (error) {
      console.error("Erro durante o cadastro:", error);
      toast.error("Ocorreu um erro ao tentar criar sua conta");
    } finally {
      setLoading(false);
    }
  }

  async function handleSocialLogin(provider: SupportedProvider) {
    setLoading(true);
    try {
      // Simulate social login
      console.log(`Social signup with ${provider}`);
      toast.success(`Cadastro com ${provider} iniciado!`);
    } catch (error) {
      console.error("Erro no login social:", error);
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
            <span className="bg-white/90 px-2 text-muted-foreground">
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
                <FormLabel>Nome de usuário</FormLabel>
                <FormControl>
                  <Input {...field} className="h-11" type="text" placeholder="Seu nome" />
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
                  <Input {...field} className="h-11" type="email" placeholder="seu@email.com" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="text-sm text-muted-foreground mt-2">
            Você receberá um email para confirmar sua conta.
          </div>

          <Button
            type="submit"
            variant="entrarButton"
            className="w-full h-11"
            disabled={loading}
          >
            {loading ? (
              <>
                <LuLoader className="animate-spin mr-2" />
                Criando conta...
              </>
            ) : (
              <>
                <LuUser className="mr-2" />
                Criar Conta
              </>
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
