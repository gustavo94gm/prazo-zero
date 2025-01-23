'use client'

import { memo } from 'react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface PageSizeControlProps {
  pageSize: number
  setPageSize: (size: number) => void
  totalItems: number
}

export const PageSizeControl = memo(({ 
  pageSize, 
  setPageSize,
  totalItems
}: PageSizeControlProps) => (
  <div className="flex items-center space-x-2">
    <p className="text-sm text-muted-foreground">
      Produtos por página
    </p>
    <Select
      value={`${pageSize}`}
      onValueChange={(value) => {
        setPageSize(value === "all" ? totalItems : Number(value))
      }}
    >
      <SelectTrigger className="h-8 w-[70px]">
        <SelectValue placeholder={pageSize} />
      </SelectTrigger>
      <SelectContent side="top">
        {[5, 10, 20, 30, 40, 50].map((size) => (
          <SelectItem key={size} value={`${size}`}>
            {size}
          </SelectItem>
        ))}
        <SelectItem value="all">Todos</SelectItem>
      </SelectContent>
    </Select>
  </div>
))

PageSizeControl.displayName = 'PageSizeControl' 