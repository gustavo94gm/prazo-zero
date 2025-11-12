import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { sessionManager } from '@prazo-zero/session';
import { Button, Card } from '@prazo-zero/design-system';
import { H3, P } from '@/components/Typography';
import type { SessionData } from '@prazo-zero/session';

export function OAuthCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const accessToken = searchParams.get('access_token');
        const refreshToken = searchParams.get('refresh_token');

        if (!accessToken || !refreshToken) {
          setError('Tokens de autenticação não encontrados');
          return;
        }

        const response = await fetch(
          `${
            import.meta.env.MODE === 'production'
              ? 'https://auth.prazozero.com.br/api/v1/session/me'
              : 'http://localhost:3001/api/v1/session/me'
          }`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
            credentials: 'include',
          }
        );

        if (!response.ok) {
          throw new Error(
            `Falha ao buscar dados do usuário: ${response.status}`
          );
        }

        const userData = await response.json();
        const sessionData: SessionData = {
          userId: userData.user?.id || userData.id,
          email: userData.user?.email || userData.email,
          role: 'user',
          firstName:
            userData.user?.name?.split(' ')[0] || userData.name?.split(' ')[0],
          lastName:
            userData.user?.name?.split(' ').slice(1).join(' ') ||
            userData.name?.split(' ').slice(1).join(' '),
          accessToken: accessToken,
          expiresAt: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60, // 7 dias em segundos
          issuedAt: Math.floor(Date.now() / 1000),
          sessionId: crypto.randomUUID(),
        };

        sessionManager.setSession(sessionData);

        await new Promise((resolve) => setTimeout(resolve, 100));

        window.location.href = '/';
      } catch (err) {
        setError('Ocorreu um erro ao fazer login. Tente novamente.');
      }
    };

    handleCallback();
  }, [searchParams, navigate]);

  return (
    <div className='relative min-h-screen w-full overflow-hidden'>
      <div className='absolute inset-0 z-0'>
        <div className='absolute inset-0 bg-gradient-to-b from-[#007a55] via-[#1d293d] to-[#1a2536]' />
        <div className='absolute bottom-0 h-1/4 w-full bg-gradient-to-b from-[#1a2536] to-[#ffffff33] opacity-40' />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxkZWZzPjxsaW5lYXJHcmFkaWVudCBpZD0iZyIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIHgxPSIwJSIgeTE9IjAlIiB4Mj0iMTAwJSIgeTI9IjEwMCUiPjxzdG9wIHN0b3AtY29sb3I9IiMwMDdhNTUiIG9mZnNldD0iMCUiLz48c3RvcCBzdG9wLWNvbG9yPSIjMWQyOTNkIiBvZmZzZXQ9IjgwJSIvPjxzdG9wIHN0b3AtY29sb3I9IiMxYTI1MzYiIG9mZnNldD0iMTAwJSIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZykiIC8+PC9zdmc+')] opacity-30" />
        <div className='absolute inset-0 animate-stripes bg-[linear-gradient(135deg,#007a55 25%,transparent 25%,transparent 50%,#1d293d 50%,#1d293d 75%,transparent 75%,transparent)] bg-[length:20px_20px] opacity-20' />
      </div>
      <div className='relative z-10 flex min-h-screen items-center justify-center'>
        {error ? (
          <Card className='w-full max-w-md p-8 bg-white'>
            <H3 className='text-center mb-4'>Erro no Login</H3>
            <P className='text-center text-red-600'>{error}</P>
            <Button
              onClick={() => navigate('/auth/login')}
              variant='entrarButton'
              className='mt-6 w-full rounded-md'
            >
              Tentar Novamente
            </Button>
          </Card>
        ) : (
          <Card className='w-full max-w-md p-8 bg-white'>
            <div className='flex flex-col items-center space-y-4'>
              <div className='h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-primary' />
              <H3 className='text-center'>Finalizando login...</H3>
              <P className='text-center text-gray-600'>
                Por favor, aguarde enquanto configuramos sua sessão.
              </P>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
