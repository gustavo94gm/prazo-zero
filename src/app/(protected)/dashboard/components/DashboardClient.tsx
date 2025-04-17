"use client";

import React, { useEffect, useState } from "react";
import { useProductStore } from "@/store/useProductStore";
import { useAlertDays } from "@/hooks/useAlertDays";

// Importando todos os componentes do dashboard
import { ExpiringProductsList } from "./ExpiringProductsList";
import { ProductExpirationChart } from "./ProductExpirationChart";
import { RecentActivitiesLog } from "./RecentActivitiesLog";

export default function DashboardClient() {
  const {
    products,
    notifications,
    isLoading,
    initializeRealtimeSubscription,
    syncProductsFromDB,
  } = useProductStore();
  const { alertDays } = useAlertDays();
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Simulando logs de atividades recentes (em um sistema real, isso viria de uma API)
  const [activities, setActivities] = useState<
    Array<{
      id: string;
      type: "added" | "updated" | "removed";
      productName: string;
      timestamp: Date;
      details?: string;
    }>
  >([]);

  // Inicializar a assinatura realtime e sincronizar produtos
  useEffect(() => {
    const unsubscribe = initializeRealtimeSubscription();
    syncProductsFromDB();

    return () => {
      unsubscribe();
    };
  }, [initializeRealtimeSubscription, syncProductsFromDB]);

  // Gerar logs de atividades simulados
  useEffect(() => {
    // Simulando logs de atividades com base nos produtos existentes
    const sampleActivities = products.slice(0, 10).map((product, index) => {
      const now = new Date();
      const hours = Math.floor(Math.random() * 24);
      const timestamp = new Date(now.setHours(now.getHours() - hours));

      const types: Array<"added" | "updated" | "removed"> = [
        "added",
        "updated",
        "removed",
      ];
      const randomType = types[Math.floor(Math.random() * types.length)];

      return {
        id: `activity-${index}`,
        type: randomType,
        productName: product.nome_do_produto,
        timestamp,
        details:
          randomType === "updated"
            ? "Alteração na quantidade em estoque ou data de validade"
            : undefined,
      };
    });

    // Ordenar por timestamp (mais recente primeiro)
    setActivities(
      sampleActivities.sort(
        (a, b) => b.timestamp.getTime() - a.timestamp.getTime()
      )
    );
  }, [products]);

  // Calcular estatísticas do dashboard
  const dashboardStats = React.useMemo(() => {
    const expired = notifications.expired.length;
    const nearExpiration = notifications.nearExpiration.length;
    const normal = products.length - expired - nearExpiration;

    // Cálculo do valor total do estoque (simulado)
    const averageProductPrice = 25; // Valor médio de cada produto em R$
    const totalStockValue = products.reduce((sum, product) => {
      return sum + product.quantidade_em_estoque * averageProductPrice;
    }, 0);

    return {
      total: products.length,
      expired,
      nearExpiration,
      normal,
      totalStockValue,
    };
  }, [products, notifications]);

  // Função para atualizar os dados
  const handleRefreshData = async () => {
    setIsRefreshing(true);
    try {
      await syncProductsFromDB();
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <div className="grid gap-6">
      {/* Seções em grade */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico de distribuição de validade */}
        <ProductExpirationChart products={products} />

        {/* Lista de produtos expirando */}
        <ExpiringProductsList
          products={[...notifications.expired, ...notifications.nearExpiration]}
          limit={5}
          showExpired={true}
        />
      </div>

      {/* Logs de atividades recentes */}
      <RecentActivitiesLog activities={activities} />
    </div>
  );
}
