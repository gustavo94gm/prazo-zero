import { useState, useEffect } from 'react';

export interface BreadcrumbItem {
  label: string;
  href: string;
  isCurrentPage?: boolean;
}

interface RouteConfig {
  label: string;
  path: string;
}

const routeConfigMap: Record<string, RouteConfig> = {
  '/': { label: 'Página Inicial', path: '/' },
  '/home': { label: 'Página Inicial', path: '/home' },
  '/team': { label: 'Gerenciamento de Equipes', path: '/team' },
  '/inventory-control': {
    label: 'Controle de Estoque',
    path: '/inventory-control',
  },
  '/donations': { label: 'Doações', path: '/donations' },
};

export function useBreadcrumb(): BreadcrumbItem[] {
  const [breadcrumbs, setBreadcrumbs] = useState<BreadcrumbItem[]>([]);

  useEffect(() => {
    const updateBreadcrumbs = () => {
      const currentPath = window.location.pathname;
      const items: BreadcrumbItem[] = [];

      items.push({
        label: 'Página Inicial',
        href: '/',
        isCurrentPage: currentPath === '/' || currentPath === '/home',
      });

      if (currentPath !== '/' && currentPath !== '/home') {
        const config = routeConfigMap[currentPath];

        if (config) {
          items.push({
            label: config.label,
            href: config.path,
            isCurrentPage: true,
          });
        }
      }

      setBreadcrumbs(items);
    };

    updateBreadcrumbs();

    window.addEventListener('single-spa:routing-event', updateBreadcrumbs);
    window.addEventListener('popstate', updateBreadcrumbs);

    return () => {
      window.removeEventListener('single-spa:routing-event', updateBreadcrumbs);
      window.removeEventListener('popstate', updateBreadcrumbs);
    };
  }, []);

  return breadcrumbs;
}
