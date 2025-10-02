import type { Table, Column } from '@tanstack/react-table';
import React from 'react';
import { LuSettings2 } from 'react-icons/lu';
import { Button } from '@/shared/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu';

interface ColumnVisibilityProps<TData> {
  table: Table<TData>;
}

function humanizeId(id: string): string {
  return id
    .replace(/_/g, ' ')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function getColumnLabel<TData>(column: Column<TData, unknown>): string {
  const headerDef = column.columnDef.header;
  let rendered: React.ReactNode | undefined;

  if (typeof headerDef === 'function') {
    const headerRenderer = headerDef as unknown as (ctx: {
      column: Column<TData, unknown>;
    }) => React.ReactNode;
    rendered = headerRenderer({ column });
  } else {
    rendered = headerDef as React.ReactNode;
  }

  if (typeof rendered === 'string') return rendered;

  if (React.isValidElement(rendered)) {
    const children = (
      rendered as React.ReactElement<{ children?: React.ReactNode }>
    ).props?.children;
    if (typeof children === 'string') return children;

    if (Array.isArray(children)) {
      const textChild = children.find((c) => typeof c === 'string');
      if (textChild) return textChild as string;
    }
  }

  return humanizeId(column.id);
}

export function ColumnVisibility<TData>({
  table,
}: ColumnVisibilityProps<TData>) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant='outline' size='sm' className='ml-auto'>
          <LuSettings2 className='mr-2 h-4 w-4' />
          Colunas
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-[200px]' forceMount>
        <DropdownMenuLabel>Visibilidade das Colunas</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {table
          .getAllColumns()
          .filter((column) => column.getCanHide())
          .map((column) => {
            const label = getColumnLabel(column);
            return (
              <DropdownMenuCheckboxItem
                key={column.id}
                checked={column.getIsVisible()}
                onCheckedChange={(value) => column.toggleVisibility(!!value)}
              >
                {label}
              </DropdownMenuCheckboxItem>
            );
          })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
