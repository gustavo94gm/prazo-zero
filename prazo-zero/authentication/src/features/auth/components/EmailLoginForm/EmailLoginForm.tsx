import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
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
import { emailSchema, type EmailFormValues } from '@/features/auth/schemas';
import { useEmailVerification } from '@/features/auth/hooks';

interface EmailLoginFormProps {
  onEmailSubmitted: (email: string) => void;
  onNavigateToSignUp: () => void;
}

export function EmailLoginForm({
  onEmailSubmitted,
  onNavigateToSignUp,
}: EmailLoginFormProps) {
  const { verifyEmail, loading } = useEmailVerification();

  const form = useForm<EmailFormValues>({
    resolver: zodResolver(emailSchema),
    defaultValues: {
      email: '',
    },
  });

  async function onSubmit(values: EmailFormValues) {
    const exists = await verifyEmail(values.email);

    if (exists) {
      toast.success('Email verificado! Prossiga para o login.');
      onEmailSubmitted(values.email);
    } else {
      toast.info('Email não encontrado. Crie uma conta para continuar.');
      onNavigateToSignUp();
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
