import { sessionManager } from '@prazo-zero/session';
import { SIDEBAR_URL, REDIRECT_DELAY } from '@/core/config/constants';

export async function handleSuccessfulLogin() {
  const session = await sessionManager.fetchSession();

  if (session) {
    setTimeout(() => {
      window.location.href = SIDEBAR_URL;
    }, REDIRECT_DELAY);
  }
}
