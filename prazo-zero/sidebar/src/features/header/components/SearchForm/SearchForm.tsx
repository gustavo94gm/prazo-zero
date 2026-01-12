import { useCommandMenu, SearchDialog, SearchInput } from '@/features';

export function SearchForm() {
  const { open, setOpen } = useCommandMenu();

  return (
    <div className='grow'>
      <SearchInput />
      <SearchDialog open={open} onOpenChange={setOpen} />
    </div>
  );
}
