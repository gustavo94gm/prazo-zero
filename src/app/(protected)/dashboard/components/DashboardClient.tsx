"use client";

import React, { useEffect, useState } from "react";
import { useProductStore } from "@/store/useProductStore";

// Importando todos os componentes do dashboard
import { RecentActivitiesLog } from "./RecentActivitiesLog";

export default function DashboardClient() {
  const {
    products,
    initializeRealtimeSubscription,
    syncProductsFromDB,
  } = useProductStore();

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

    return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Logs de atividades recentes */}
      <RecentActivitiesLog activities={activities} />
    </div>
  );
}
