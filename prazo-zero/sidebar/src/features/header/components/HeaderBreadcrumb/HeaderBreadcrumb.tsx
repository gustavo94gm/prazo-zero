import { Home } from 'lucide-react';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@prazo-zero/design-system';
import { useBreadcrumb } from '@/shared/hooks';

export function HeaderBreadcrumb() {
  const breadcrumbs = useBreadcrumb();

  const handleNavigation = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    e.preventDefault();
    if ((window as any).singleSpaNavigate) {
      (window as any).singleSpaNavigate(href);
    } else {
      window.location.href = href;
    }
  };

  return (
    <Breadcrumb className='hidden sm:block'>
      <BreadcrumbList className='rounded-md border bg-background px-3 py-2 shadow-xs'>
        {breadcrumbs.map((item, index) => (
          <div key={item.href} className='flex items-center gap-2'>
            <BreadcrumbItem>
              {item.isCurrentPage ? (
                <BreadcrumbPage>{item.label}</BreadcrumbPage>
              ) : (
                <BreadcrumbLink
                  href={item.href}
                  onClick={(e) => handleNavigation(e, item.href)}
                  className='flex items-center gap-1.5'
                >
                  {index === 0 && (
                    <>
                      <Home size={16} aria-hidden='true' />
                      <span className='sr-only'>Página Inicial</span>
                    </>
                  )}
                  {index > 0 && item.label}
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>
            {index < breadcrumbs.length - 1 && <BreadcrumbSeparator />}
          </div>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
