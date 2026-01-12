import { isSessionValid, getSessionData } from '@prazo-zero/session';
import { SIDEBAR_URL } from '@/core/config/constants';

export async function handleSuccessfulLogin() {
  const sessionData = getSessionData();

  if (sessionData) {
    console.log('Sessão criada com sucesso:', {
      userId: sessionData.userId,
      email: sessionData.email,
      expiresAt: new Date(sessionData.expiresAt * 1000).toISOString(),
    });

    if (isSessionValid()) {
      setTimeout(() => {
        window.location.href = SIDEBAR_URL;
      });
    } else {
      console.error('Sessão está expirada', {
        expiresAt: sessionData.expiresAt,
        now: Math.floor(Date.now() / 1000),
      });
      throw new Error('Sessão expirada');
    }
  } else {
    console.error('Sessão não foi criada após login');
    throw new Error('Falha ao criar sessão');
  }
}
