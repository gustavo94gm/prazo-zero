import { useEffect, useState } from 'react';

interface UseCommandMenuReturn {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export function useCommandMenu(): UseCommandMenuReturn {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  return {
    open,
    setOpen,
  };
}
