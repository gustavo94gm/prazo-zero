"use client";

import { useEffect, useState } from "react";
import { differenceInDays } from "date-fns";

interface Product {
  id: number;
  nome_do_produto: string;
  data_de_validade: string;
  quantidade_em_estoque: number;
  dias_alerta?: number;
  data_de_validade_do_produto?: string;
}

interface ProductNotification {
  id: number;
  nome_do_produto: string;
  data_de_validade: string;
  data_de_validade_do_produto?: string;
  quantidade_em_estoque: number;
  status: "near_expiration" | "expired";
  daysUntilExpiration?: number;
}

interface UseProductNotifications {
  nearExpiration: ProductNotification[];
  expired: ProductNotification[];
  hasNotifications: boolean;
  totalNotifications: number;
}

export function useProductNotifications(
  products: Product[]
): UseProductNotifications {
  const [notifications, setNotifications] = useState<{
    nearExpiration: ProductNotification[];
    expired: ProductNotification[];
  }>({
    nearExpiration: [],
    expired: [],
  });

  useEffect(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const categorizedProducts = products.reduce<{
      nearExpiration: ProductNotification[];
      expired: ProductNotification[];
    }>(
      (acc, product) => {
        const expirationDate = new Date(
          product.data_de_validade || product.data_de_validade_do_produto || ""
        );
        expirationDate.setHours(0, 0, 0, 0);

        const daysUntilExpiration = differenceInDays(expirationDate, today);

        const notification = {
          id: product.id,
          nome_do_produto: product.nome_do_produto,
          data_de_validade: product.data_de_validade || "",
          data_de_validade_do_produto:
            product.data_de_validade_do_produto || "",
          quantidade_em_estoque: product.quantidade_em_estoque,
          status: "near_expiration" as const,
          daysUntilExpiration,
        };

        if (daysUntilExpiration < 0) {
          acc.expired.push({
            ...notification,
            status: "expired",
          });
        } else if (daysUntilExpiration <= (product.dias_alerta || 14)) {
          acc.nearExpiration.push(notification);
        }

        return acc;
      },
      { nearExpiration: [], expired: [] }
    );

    categorizedProducts.nearExpiration.sort(
      (a, b) => (a.daysUntilExpiration || 0) - (b.daysUntilExpiration || 0)
    );

    categorizedProducts.expired.sort(
      (a, b) => (b.daysUntilExpiration || 0) - (a.daysUntilExpiration || 0)
    );

    setNotifications(categorizedProducts);
  }, [products]);

  return {
    ...notifications,
    hasNotifications:
      notifications.nearExpiration.length > 0 ||
      notifications.expired.length > 0,
    totalNotifications:
      notifications.nearExpiration.length + notifications.expired.length,
  };
}
