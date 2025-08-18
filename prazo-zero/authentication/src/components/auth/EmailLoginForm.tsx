import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { LuMail, LuLoader } from "react-icons/lu";
import { toast } from "sonner";

const emailSchema = z.object({
  email: z.string().email("Email inválido"),
});

type EmailFormValues = z.infer<typeof emailSchema>;

interface EmailLoginFormProps {
  onEmailSubmitted: (email: string) => void;
}

export default function EmailLoginForm({ onEmailSubmitted }: EmailLoginFormProps) {
  const [loading, setLoading] = useState(false);

  const form = useForm<EmailFormValues>({
    resolver: zodResolver(emailSchema),
    defaultValues: {
      email: "",
    },
  });

  async function onSubmit(values: EmailFormValues) {
    setLoading(true);
    try {
      // For simplicity, we'll just proceed with the email
      // In a real implementation, you might want to check if the user exists
      console.log("Email provided:", values.email);
      toast.success("Email verificado!");
      onEmailSubmitted(values.email);
    } catch (error) {
      console.error("Erro ao verificar email:", error);
      toast.error("Erro ao verificar email");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
                  placeholder="seu@email.com"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          type="submit"
          variant="entrarButton"
          className="w-full h-11"
          disabled={loading}
        >
          {loading ? (
            <>
              <LuLoader className="animate-spin mr-2" />
              Verificando...
            </>
          ) : (
            <>
              <LuMail className="mr-2" />
              Continuar
            </>
          )}
        </Button>
      </form>
    </Form>
  );
}
