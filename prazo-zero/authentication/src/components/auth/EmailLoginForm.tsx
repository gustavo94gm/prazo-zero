import { authClient } from '@/lib/auth-config';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { LuMail, LuLoader } from 'react-icons/lu';
import { toast } from 'sonner';

const emailSchema = z.object({
  email: z.string().email('Email inválido'),
});

type EmailFormValues = z.infer<typeof emailSchema>;

interface EmailLoginFormProps {
  onEmailSubmitted: (email: string) => void;
  setActiveTab: (tab: 'signin' | 'signup') => void;
}

export default function EmailLoginForm({
  onEmailSubmitted,
  setActiveTab,
}: EmailLoginFormProps) {
  const [loading, setLoading] = useState(false);

  const form = useForm<EmailFormValues>({
    resolver: zodResolver(emailSchema),
    defaultValues: {
      email: '',
    },
  });

  async function onSubmit(values: EmailFormValues) {
    setLoading(true);
    try {
      const { exists } = await authClient.checkEmail(values.email);

      if (exists) {
        toast.success('Email verificado! Prossiga para o login.');
        onEmailSubmitted(values.email);
      } else {
        toast.info('Email não encontrado. Crie uma conta para continuar.');
        setActiveTab('signup');
      }
    } catch (error) {
      console.error('Erro ao verificar email:', error);
      toast.error('Erro ao verificar email. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4'>
        <FormField
          control={form.control}
          name='email'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  className='h-11'
                  type='email'
                  placeholder='seu@email.com'
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          type='submit'
          variant='entrarButton'
          className='w-full h-11'
          disabled={loading}
        >
          {loading ? (
            <>
              <LuLoader className='animate-spin mr-2' />
              Verificando...
            </>
          ) : (
            <>
              <LuMail className='mr-2' />
              Continuar
            </>
          )}
        </Button>
      </form>
    </Form>
  );
}
