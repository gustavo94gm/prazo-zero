import React from "react";

interface ProductStats {
  total: number;
  expired: number;
  nearExpiration: number;
  normal: number;
}

interface ProductsDashboardProps {
  stats: ProductStats;
  alertDays: number;
}

export function ProductsDashboard({
  stats,
  alertDays,
}: ProductsDashboardProps) {
  // Cálculo de porcentagens para o gráfico
  const totalNonZero = stats.total || 1; // Evitar divisão por zero
  const expiredPercentage = Math.round((stats.expired / totalNonZero) * 100);
  const nearExpirationPercentage = Math.round(
    (stats.nearExpiration / totalNonZero) * 100
  );
  const normalPercentage = Math.round((stats.normal / totalNonZero) * 100);

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">
        Resumo de Produtos
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
          <p className="text-sm font-medium text-gray-500">Total de Produtos Cadastrados</p>
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
        </div>
        <div className="bg-red-50 rounded-lg p-4 border border-red-200">
          <p className="text-sm font-medium text-red-600">Produtos Vencidos</p>
          <p className="text-2xl font-bold text-red-700">{stats.expired}</p>
          <p className="text-xs text-red-500 mt-1">
            {expiredPercentage}% do total
          </p>
        </div>
        <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
          <p className="text-sm font-medium text-yellow-600">
            Próximos ao Vencimento
          </p>
          <p className="text-2xl font-bold text-yellow-700">
            {stats.nearExpiration}
          </p>
          <p className="text-xs text-yellow-500 mt-1">
            {nearExpirationPercentage}% do total • Alerta configurado para {alertDays} dias antes do vencimento
          </p>
        </div>
        <div className="bg-green-50 rounded-lg p-4 border border-green-200">
          <p className="text-sm font-medium text-green-600">Produtos Dentro da Validade</p>
          <p className="text-2xl font-bold text-green-700">{stats.normal}</p>
          <p className="text-xs text-green-500 mt-1">
            {normalPercentage}% do total
          </p>
        </div>
      </div>

      <div className="relative pt-1">
        <h3 className="text-sm font-medium text-gray-700 mb-2">
          Distribuição de Produtos
        </h3>
        <div className="flex h-4 overflow-hidden text-xs rounded-full bg-gray-200">
          {stats.expired > 0 && (
            <div
              style={{ width: `${expiredPercentage}%` }}
              className="flex flex-col justify-center text-center text-white bg-red-500 shadow-none whitespace-nowrap"
            >
              {expiredPercentage > 8 && `${expiredPercentage}%`}
            </div>
          )}
          {stats.nearExpiration > 0 && (
            <div
              style={{ width: `${nearExpirationPercentage}%` }}
              className="flex flex-col justify-center text-center text-white bg-yellow-500 shadow-none whitespace-nowrap"
            >
              {nearExpirationPercentage > 8 && `${nearExpirationPercentage}%`}
            </div>
          )}
          {stats.normal > 0 && (
            <div
              style={{ width: `${normalPercentage}%` }}
              className="flex flex-col justify-center text-center text-white bg-green-500 shadow-none whitespace-nowrap"
            >
              {normalPercentage > 8 && `${normalPercentage}%`}
            </div>
          )}
        </div>
        <div className="flex justify-between text-xs text-gray-600 mt-1">
          <div className="flex items-center">
            <span className="inline-block w-3 h-3 mr-1 bg-red-500 rounded-full"></span>
            <span>Vencidos</span>
          </div>
          <div className="flex items-center">
            <span className="inline-block w-3 h-3 mr-1 bg-yellow-500 rounded-full"></span>
            <span>Próximos ao vencimento</span>
          </div>
          <div className="flex items-center">
            <span className="inline-block w-3 h-3 mr-1 bg-green-500 rounded-full"></span>
            <span>Normais</span>
          </div>
        </div>
      </div>
    </div>
  );
}
