import { useState, useEffect, startTransition } from 'react';
import { Input } from '@prazo-zero/design-system';
import { formatDate, toInputDate } from '@/shared/utils/date';

interface EditableDateCellProps {
  productId: string;
  initialValue?: string;
  onSave: (productId: string, date: string) => void;
  error?: string;
}

function isEmptyDate(value?: string) {
  if (!value) return true;
  const v = value.trim();
  return v === '' || v === '-';
}

export function EditableDateCell({
  productId,
  initialValue,
  onSave,
  error,
}: EditableDateCellProps) {
  const [value, setValue] = useState(() => {
    if (isEmptyDate(initialValue)) return '';
    return toInputDate(initialValue as string);
  });
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (isEmptyDate(initialValue)) {
      setValue('');
    } else {
      setValue(toInputDate(initialValue as string));
    }
  }, [initialValue]);

  const handleBlur = () => {
    setIsEditing(false);
    if (value && value.trim() !== '') {
      startTransition(() => {
        onSave(productId, value);
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleBlur();
    } else if (e.key === 'Escape') {
      setValue(
        isEmptyDate(initialValue) ? '' : toInputDate(initialValue as string)
      );
      setIsEditing(false);
    }
  };

  if (isEditing) {
    return (
      <Input
        type='date'
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        autoFocus
        className='h-8 w-full'
      />
    );
  }

  return (
    <div className='flex flex-col gap-1'>
      <div
        onClick={() => setIsEditing(true)}
        className='cursor-pointer hover:bg-accent hover:bg-opacity-50 rounded px-2 py-1 min-h-[32px] flex items-center transition-colors'
        title='Clique para editar'
        role='button'
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            setIsEditing(true);
          }
        }}
      >
        {!isEmptyDate(value) ? (
          <span>{formatDate(value)}</span>
        ) : (
          <span className='text-muted-foreground italic'>
            Clique para adicionar data
          </span>
        )}
      </div>
      {error && (
        <span className='text-xs text-red-500' title={error}>
          Erro ao salvar
        </span>
      )}
    </div>
  );
}
