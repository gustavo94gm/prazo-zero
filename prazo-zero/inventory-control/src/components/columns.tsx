import type { ColumnDef, Column } from "@tanstack/react-table";
import {
  LuArrowUpDown,
  LuArrowDownNarrowWide,
  LuArrowUpNarrowWide,
} from "react-icons/lu";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import {
  calculateDaysUntilExpiration,
  normalizeDate,
  formatPostgresDate,
  formatPostgresDateTime,
} from "../utils/dateUtils";
import type { Product } from "../types/product";

interface SortButtonProps<TData> {
  column: Column<TData, unknown>;
  children: React.ReactNode;
}

function SortButton<TData>({ column, children }: SortButtonProps<TData>) {
  return (
    <Button
      variant="ghost"
      onClick={() => {
        const currentSort = column.getIsSorted();
        if (!currentSort) {
          column.toggleSorting(false);
        } else if (currentSort === "asc") {
          column.toggleSorting(true);
        } else {
          column.clearSorting();
        }
      }}
      className="hover:bg-transparent"
    >
      {children}
      <div className="ml-2 h-4 w-4">
        {column.getIsSorted() === "asc" ? (
          <LuArrowUpNarrowWide className="h-4 w-4" />
        ) : column.getIsSorted() === "desc" ? (
          <LuArrowDownNarrowWide className="h-4 w-4" />
        ) : (
          <LuArrowUpDown className="h-4 w-4 opacity-50" />
        )}
      </div>
    </Button>
  );
}

function getProductStatus(validadeDate: Date, alertDays: number) {
  const daysUntilExpiration = calculateDaysUntilExpiration(validadeDate);

  if (daysUntilExpiration < 0) {
    return {
      status: "Vencido",
      variant: "destructive" as const,
      daysText: `há ${Math.abs(daysUntilExpiration)} dia${Math.abs(daysUntilExpiration) === 1 ? "" : "s"}`,
    };
  }

  if (daysUntilExpiration === 0) {
    return {
      status: "Vence hoje",
      variant: "secondary" as const,
      daysText: "",
    };
  }

  if (daysUntilExpiration <= alertDays) {
    return {
      status: "Vence em breve:",
      variant: "secondary" as const,
      daysText: `${daysUntilExpiration} dia${daysUntilExpiration === 1 ? "" : "s"}`,
    };
  }

  return {
    status: "OK:",
    variant: "outline" as const,
    daysText: `faltam ${daysUntilExpiration} dia${daysUntilExpiration === 1 ? "" : "s"}`,
  };
}

export const columns: ColumnDef<Product>[] = [
  {
    accessorKey: "nome_do_produto",
    header: ({ column }) => <SortButton column={column}>Produto</SortButton>,
    cell: ({ row }) => {
      const nome = row.getValue("nome_do_produto") as string;
      return nome || "-";
    },
    enableHiding: false,
    size: 250,
  },
  {
    accessorKey: "data_de_validade_do_produto",
    header: ({ column }) => (
      <SortButton column={column}>Data de Validade</SortButton>
    ),
    cell: ({ row }) => {
      const date = row.getValue("data_de_validade_do_produto") as string;
      if (!date) return "-";

      return formatPostgresDate(date);
    },
    size: 150,
  },
  {
    id: "statusProduto",
    header: ({ column }) => (
      <SortButton column={column}>Estado do Produto</SortButton>
    ),
    accessorFn: (row) => {
      return calculateDaysUntilExpiration(
        row.data_de_validade_do_produto || row.data_de_validade || ""
      );
    },
    cell: ({ row, table }) => {
      const dateValue = row.getValue("data_de_validade_do_produto");
      if (!dateValue) return <Badge variant="destructive">Sem data</Badge>;

      const date = normalizeDate(dateValue as string);
      const alertDays =
        (table.options.meta as { alertDays?: number })?.alertDays || 14;
      const { status, variant, daysText } = getProductStatus(date, alertDays);

      return (
        <Badge variant={variant}>
          {status} {daysText}
        </Badge>
      );
    },
    filterFn: (row, _id, filterValue: string) => {
      const dateValue = row.getValue("data_de_validade_do_produto");
      if (!dateValue) return false;

      const date = normalizeDate(dateValue as string);
      const alertDays = 14;
      const { status } = getProductStatus(date, alertDays);
      return status.toLowerCase().includes(filterValue.toLowerCase());
    },
    size: 150,
  },
  {
    accessorKey: "quantidade_em_estoque",
    header: ({ column }) => <SortButton column={column}>Estoque</SortButton>,
    cell: ({ row }) => {
      const estoque = row.getValue("quantidade_em_estoque") as number;
      return estoque ? estoque.toFixed(0) : "-";
    },
    size: 100,
  },
  {
    accessorKey: "lote_do_produto",
    header: ({ column }) => <SortButton column={column}>Lote</SortButton>,
    cell: ({ row }) => {
      const lote = row.getValue("lote_do_produto");
      return lote ? lote : "-";
    },
    size: 120,
  },
  {
    accessorKey: "ean",
    header: ({ column }) => <SortButton column={column}>EAN</SortButton>,
    cell: ({ row }) => {
      const ean = row.getValue("ean") as string;
      return ean || "-";
    },
    size: 150,
  },
  {
    accessorKey: "peso_do_produto",
    header: ({ column }) => <SortButton column={column}>Peso (kg)</SortButton>,
    cell: ({ row }) => {
      const peso = row.getValue("peso_do_produto") as number;
      return peso && peso > 0 ? peso.toFixed(3) : "-";
    },
    size: 120,
  },
  {
    accessorKey: "data_de_cadastro",
    header: ({ column }) => (
      <SortButton column={column}>Data de Cadastro</SortButton>
    ),
    cell: ({ row }) => {
      const date = row.getValue("data_de_cadastro") as string;
      if (!date) return "-";

      return formatPostgresDateTime(date);
    },
    size: 150,
  },
];
