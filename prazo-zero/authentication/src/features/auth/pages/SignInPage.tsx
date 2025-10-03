import { Suspense } from 'react';
import * as Typography from '@/components/Typography';
import { AuthTabs } from '@/features/auth/components/AuthTabs';
import { useOAuthRedirect } from '@/features/auth/hooks';

function AuthTabsWrapper() {
  return (
    <Suspense
      fallback={<div className='animate-pulse h-96 bg-gray-200 rounded-lg' />}
    >
      <AuthTabs />
    </Suspense>
  );
}

export function SignInPage() {
  useOAuthRedirect();

  return (
    <div className='min-h-screen relative flex items-center justify-center overflow-hidden'>
      <div className='absolute inset-0 z-0'>
        <div className='absolute inset-0 bg-gradient-to-b from-[#007a55] via-[#1d293d] to-[#1a2536]' />
        <div className='absolute bottom-0 h-1/4 w-full bg-gradient-to-b from-[#1a2536] to-[#ffffff33] opacity-40' />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxkZWZzPjxsaW5lYXJHcmFkaWVudCBpZD0iZyIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIHgxPSIwJSIgeTE9IjAlIiB4Mj0iMTAwJSIgeTI9IjEwMCUiPjxzdG9wIHN0b3AtY29sb3I9IiMwMDdhNTUiIG9mZnNldD0iMCUiLz48c3RvcCBzdG9wLWNvbG9yPSIjMWQyOTNkIiBvZmZzZXQ9IjgwJSIvPjxzdG9wIHN0b3AtY29sb3I9IiMxYTI1MzYiIG9mZnNldD0iMTAwJSIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZykiIC8+PC9zdmc+')] opacity-30" />
        <div className='absolute inset-0 animate-stripes bg-[linear-gradient(135deg,#007a55 25%,transparent 25%,transparent 50%,#1d293d 50%,#1d293d 75%,transparent 75%,transparent)] bg-[length:20px_20px] opacity-20' />
      </div>

      <div className='relative z-10 flex w-full mx-auto max-sm:p-4 md:pl-6 max-sm:flex-col'>
        <div className='backdrop-blur-md bg-white/90 rounded-2xl my-10 p-12 max-sm:m-0 max-sm:p-6 shadow-2xl'>
          <div className='pb-4'>
            <Typography.H1 className='text-4xl font-extrabold text-gray-900'>
              Bem vindo de volta!
            </Typography.H1>
            <Typography.P className='text-gray-700'>
              Faça login para continuar gerenciando seus produtos
            </Typography.P>
          </div>
          <AuthTabsWrapper />
        </div>

        <div className='flex-1 flex items-center justify-center md:p-12 max-sm:p-4'>
          <div className='text-white max-w-xl'>
            <Typography.H1 className='text-6xl font-extrabold mb-6 max-sm:pt-12'>
              Gerencie seus produtos com eficiência
            </Typography.H1>
            <Typography.P className='text-2xl leading-relaxed'>
              Com o Prazo-Zero, você tem o poder de{' '}
              <span className='font-bold text-[#37ecb0]'>
                gerenciar as datas de validade
              </span>{' '}
              dos produtos do seu mercado de forma{' '}
              <span className='font-bold text-[#37ecb0]'>
                prática e automatizada
              </span>
              . Receba alertas sobre itens próximos ao vencimento, evite perdas
              e mantenha a segurança alimentar dos seus clientes. Mantenha o
              controle, otimize o seu estoque e faça a diferença com o
              Prazo-Zero! <br />
              <br />
              <a
                href='https://prazozero.com.br'
                target='_blank'
                className='font-bold text-[#37ecb0] border-b-2 pb-2'
              >
                Tem dúvidas? Clique aqui para saber mais
              </a>
            </Typography.P>
          </div>
        </div>
      </div>
    </div>
  );
}
