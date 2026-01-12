import { ThemeToggle, SearchForm } from '@/features';

export function HeaderActions() {
  return (
    <div className='ml-auto flex items-center gap-2'>
      <ThemeToggle />
      <SearchForm />
    </div>
  );
}
