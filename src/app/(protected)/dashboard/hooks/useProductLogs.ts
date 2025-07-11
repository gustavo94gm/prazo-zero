"use client";

import { getProductsLogs } from "@/app/(protected)/dashboard/actions/productsLogs";
import { useQuery } from "@tanstack/react-query";

export function useProductLogs() {
  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ["productLogs"],
    queryFn: getProductsLogs,
    refetchOnWindowFocus: false,
  });

  return {
    logs: data || [],
    isLoading,
    error,
    refetch,
  };
}
