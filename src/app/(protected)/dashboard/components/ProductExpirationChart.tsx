"use client";

import React, { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface ProductWithStatus {
  id: number;
  nome_do_produto: string;
  data_de_validade_do_produto: string;
  lote_do_produto: string;
  quantidade_em_estoque: number;
  ean: string;
  peso_do_produto: number;
  data_de_cadastro: string;
  status: "normal" | "near_expiration" | "expired";
  daysUntilExpiration?: number;
}

interface ProductExpirationChartProps {
  products: ProductWithStatus[];
  showDetailed?: boolean;
}

export function ProductExpirationChart({
  products,
  showDetailed = false,
}: ProductExpirationChartProps) {
  const chartData = useMemo(() => {
    // Agrupar produtos por range de dias para vencimento
    const groups: Record<
      string,
      {
        name: string;
        range: string;
        count: number;
        quantity: number;
        products: ProductWithStatus[];
        color: string;
      }
    > = {};

    // Definir os ranges
    if (showDetailed) {
      // Ranges detalhados para aba específica
      [
        {
          name: "Vencidos há +30 dias",
          min: -Infinity,
          max: -31,
          color: "#ef4444",
        },
        {
          name: "Vencidos há 15-30 dias",
          min: -30,
          max: -16,
          color: "#f87171",
        },
        { name: "Vencidos há 1-15 dias", min: -15, max: -1, color: "#fca5a5" },
        { name: "Vencem hoje", min: 0, max: 0, color: "#facc15" },
        { name: "Vencem em 1-7 dias", min: 1, max: 7, color: "#fde047" },
        { name: "Vencem em 8-15 dias", min: 8, max: 15, color: "#bef264" },
        { name: "Vencem em 16-30 dias", min: 16, max: 30, color: "#86efac" },
        { name: "Vencem em 31-60 dias", min: 31, max: 60, color: "#4ade80" },
        { name: "Vencem em 61-90 dias", min: 61, max: 90, color: "#22c55e" },
        {
          name: "Vencem em +90 dias",
          min: 91,
          max: Infinity,
          color: "#16a34a",
        },
      ].forEach(({ name, min, max, color }) => {
        groups[name] = {
          name,
          range: `${min === -Infinity ? "<" : min} a ${
            max === Infinity ? ">" : max
          } dias`,
          count: 0,
          quantity: 0,
          products: [],
          color,
        };
      });
    } else {
      // Ranges simplificados para overview
      [
        { name: "Vencidos", min: -Infinity, max: -1, color: "#ef4444" },
        { name: "Vencem em 1-15 dias", min: 0, max: 15, color: "#facc15" },
        { name: "Vencem em 16-30 dias", min: 16, max: 30, color: "#bef264" },
        { name: "Vencem em 31-90 dias", min: 31, max: 90, color: "#4ade80" },
        {
          name: "Vencem em +90 dias",
          min: 91,
          max: Infinity,
          color: "#16a34a",
        },
      ].forEach(({ name, min, max, color }) => {
        groups[name] = {
          name,
          range: `${min === -Infinity ? "<" : min} a ${
            max === Infinity ? ">" : max
          } dias`,
          count: 0,
          quantity: 0,
          products: [],
          color,
        };
      });
    }

    // Agrupar produtos de acordo com os dias para vencimento
    products.forEach((product) => {
      const days = product.daysUntilExpiration || 0;

      for (const [name, group] of Object.entries(groups)) {
        const range = name as keyof typeof groups;
        const rangeData = groups[range];

        if (showDetailed) {
          // Lógica para ranges detalhados
          if (
            (range === "Vencidos há +30 dias" && days <= -31) ||
            (range === "Vencidos há 15-30 dias" &&
              days >= -30 &&
              days <= -16) ||
            (range === "Vencidos há 1-15 dias" && days >= -15 && days <= -1) ||
            (range === "Vencem hoje" && days === 0) ||
            (range === "Vencem em 1-7 dias" && days >= 1 && days <= 7) ||
            (range === "Vencem em 8-15 dias" && days >= 8 && days <= 15) ||
            (range === "Vencem em 16-30 dias" && days >= 16 && days <= 30) ||
            (range === "Vencem em 31-60 dias" && days >= 31 && days <= 60) ||
            (range === "Vencem em 61-90 dias" && days >= 61 && days <= 90) ||
            (range === "Vencem em +90 dias" && days >= 91)
          ) {
            rangeData.count++;
            rangeData.quantity += product.quantidade_em_estoque;
            rangeData.products.push(product);
            break;
          }
        } else {
          // Lógica para ranges simplificados
          if (
            (range === "Vencidos" && days < 0) ||
            (range === "Vencem em 1-15 dias" && days >= 0 && days <= 15) ||
            (range === "Vencem em 16-30 dias" && days >= 16 && days <= 30) ||
            (range === "Vencem em 31-90 dias" && days >= 31 && days <= 90) ||
            (range === "Vencem em +90 dias" && days > 90)
          ) {
            rangeData.count++;
            rangeData.quantity += product.quantidade_em_estoque;
            rangeData.products.push(product);
            break;
          }
        }
      }
    });

    // Converter o objeto em array para o Recharts
    return Object.values(groups).filter(
      (group) => showDetailed || group.count > 0
    );
  }, [products, showDetailed]);

  return (
    <div className="bg-white shadow-md rounded-lg p-6">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">
        Distribuição de Validade dos Produtos
      </h2>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{
              top: 5,
              right: 20,
              left: 20,
              bottom: 80,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="name"
              angle={-45}
              textAnchor="end"
              height={80}
              tick={{ fontSize: 12 }}
            />
            <YAxis />
            <Tooltip
              formatter={(value, name) => {
                if (name === "Quantidade")
                  return [`${value} unidades`, "Em estoque"];
                return [value, name];
              }}
              labelFormatter={(label) => `${label}`}
            />
            <Legend verticalAlign="top" height={36} />
            <Bar name="Produtos" dataKey="count" fill="#6366f1" />
            <Bar name="Quantidade" dataKey="quantity" fill="#a5b4fc" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="text-xs text-gray-500 mt-4">
        {showDetailed
          ? "Visualização detalhada da distribuição de produtos por período de validade."
          : "Visão geral da distribuição de produtos por período de validade."}
      </p>
    </div>
  );
}
