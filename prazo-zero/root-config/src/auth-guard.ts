import { isSessionValid } from '@prazo-zero/session';
import { navigateToUrl } from 'single-spa';

const PUBLIC_ROUTES = [
  '/sign-in',
  '/sign-up',
  '/verify-magic-link',
  '/verify-otp',
  '/auth/callback',
];

export function isPublicRoute(path: string): boolean {
  return PUBLIC_ROUTES.some((route) => path.startsWith(route));
}

export function checkAuthentication(): boolean {
  return isSessionValid();
}

export function canActivateRoute(path: string): boolean {
  const isPublic = isPublicRoute(path);
  const isAuthenticated = checkAuthentication();

  console.log('[AuthGuard]', {
    path,
    isPublic,
    isAuthenticated,
    canActivate: isPublic || isAuthenticated,
  });

  if (isPublic) {
    return true;
  }

  if (isAuthenticated) {
    return true;
  }

  return false;
}

export function redirectToLogin(): void {
  navigateToUrl(`/sign-in`);
}

export function redirectAuthenticatedUser(): void {
  const path = window.location.pathname;
  const isAuthenticated = checkAuthentication();

  if (isAuthenticated && isPublicRoute(path)) {
    navigateToUrl('/home');
  }
}

export function initAuthGuard(): void {
  const currentPath = window.location.pathname;

  if (checkAuthentication() && isPublicRoute(currentPath)) {
    redirectAuthenticatedUser();
    return;
  }

  if (!canActivateRoute(currentPath)) {
    redirectToLogin();
  }
}

export function setupRouteGuard(): void {
  window.addEventListener('single-spa:before-routing-event', (event: any) => {
    const newUrl = event.detail?.newUrl || window.location.href;
    const url = new URL(newUrl);
    const path = url.pathname;

    if (checkAuthentication() && isPublicRoute(path)) {
      event.preventDefault?.();
      redirectAuthenticatedUser();
      return;
    }

    if (!canActivateRoute(path)) {
      event.preventDefault?.();
      redirectToLogin();
    }
  });
}
