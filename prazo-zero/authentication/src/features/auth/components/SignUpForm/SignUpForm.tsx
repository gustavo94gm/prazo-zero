import { useState, useEffect } from 'react';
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
import { LuLoader, LuUser } from 'react-icons/lu';
import { toast } from 'sonner';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { signUpSchema, type SignUpFormValues } from '@/features/auth/schemas';
import { GoogleLoginButton } from '@/features/auth/components/GoogleLoginButton';
import { AuthSeparator } from '@/features/auth/components/AuthSeparator';
import { signUp } from '@/features/auth/api';

export function SignUpForm() {
  const [loading, setLoading] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const emailFromParams = searchParams.get('email') || '';

  const form = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: '',
      email: emailFromParams,
    },
  });

  useEffect(() => {
    if (emailFromParams) {
      form.setValue('email', emailFromParams);
      toast.success(
        'Email preenchido automaticamente - agora basta adicionar seu nome!',
        {
          duration: 4000,
        }
      );
    }
  }, [emailFromParams, form]);

  async function onSubmit(values: SignUpFormValues) {
    setLoading(true);
    try {
      await signUp(values.email, values.name);
      
      toast.success(
        'Conta criada com sucesso! Verifique seu email para confirmar.'
      );

      navigate(`/verify-magic-link?email=${encodeURIComponent(values.email)}`);
    } catch (error) {
      console.error('Erro durante o cadastro:', error);
      toast.error('Ocorreu um erro ao tentar criar sua conta');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className='flex flex-col space-y-6'
      >
        <GoogleLoginButton />
        <AuthSeparator text='Ou crie sua conta' />

        <div className='space-y-4'>
          <FormField
            control={form.control}
            name='name'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nome de usuário</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    className='h-11'
                    type='text'
                    placeholder='Seu nome'
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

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

          <div className='text-sm text-muted-foreground mt-2'>
            Você receberá um email para confirmar sua conta.
          </div>

          <Button
            type='submit'
            variant='entrarButton'
            className='w-full h-11'
            disabled={loading}
          >
            {loading ? (
              <>
                <LuLoader className='animate-spin mr-2' />
                Criando conta...
              </>
            ) : (
              <>
                <LuUser className='mr-2' />
                Criar Conta
              </>
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
