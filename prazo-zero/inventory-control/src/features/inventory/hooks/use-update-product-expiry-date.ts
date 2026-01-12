import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateAwiseProductObservation } from '@prazo-zero/api';
import { QUERY_KEYS } from '@/core/config/constants';

interface UpdateExpiryDateParams {
  productId: string;
  companyId: string;
  expiryDate: string;
}

export function useUpdateProductExpiryDate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      productId,
      companyId,
      expiryDate,
    }: UpdateExpiryDateParams) => {
      return updateAwiseProductObservation(productId, companyId, expiryDate);
    },
    onMutate: async (variables) => {
      const { companyId, productId, expiryDate } = variables;

      const queryKey = [QUERY_KEYS.PRODUCTS, companyId];
      await queryClient.cancelQueries({ queryKey });

      const previous = queryClient.getQueryData(queryKey);

      queryClient.setQueryData(queryKey, (old: any) => {
        if (!old) return old;
        if (Array.isArray(old)) {
          return old.map((p) =>
            p && p.id === productId ? { ...p, observation: expiryDate } : p
          );
        }
        if (old && Array.isArray((old as any).items)) {
          return {
            ...(old as any),
            items: (old as any).items.map((p: any) =>
              p && p.id === productId ? { ...p, observation: expiryDate } : p
            ),
          };
        }
        return old;
      });

      return { previous, queryKey };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous && ctx?.queryKey) {
        queryClient.setQueryData(ctx.queryKey, ctx.previous);
      }
    },
    onSettled: (_data, _err, variables) => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.PRODUCTS, variables.companyId],
      });
    },
  });
}
