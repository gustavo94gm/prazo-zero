import { Search } from 'lucide-react';
import { Input } from '@prazo-zero/design-system';

export function SearchInput() {
  return (
    <div className='relative mx-auto w-full max-w-xs'>
      <Input
        className='peer h-8'
        placeholder='Pesquisar...'
        type='search'
        style={{ paddingLeft: '2rem' }}
      />
      <div className='text-muted-foreground/80 pointer-events-none absolute inset-y-0 start-0 flex items-center justify-center ps-2 peer-disabled:opacity-50'>
        <Search size={16} />
      </div>
      <div className='text-muted-foreground pointer-events-none absolute inset-y-0 end-0 flex items-center justify-center pe-2'>
        <kbd className='text-muted-foreground/70 inline-flex h-5 max-h-full items-center rounded border px-1 font-[inherit] text-[0.625rem] font-medium'>
          ⌘ K
        </kbd>
      </div>
    </div>
  );
}
