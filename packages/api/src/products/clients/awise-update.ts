import { http } from '../../http/client';

export interface UpdateProductObservationRequest {
  observation: string;
}

export interface UpdateProductResponse {
  success: boolean;
  data: {
    message: string;
  };
}

export async function updateAwiseProductObservation(
  productId: string,
  companyId: string,
  observation: string
): Promise<UpdateProductResponse> {
  if (!productId) {
    throw new Error('Product ID is required to update product.');
  }

  if (!companyId) {
    throw new Error('Company ID is required to update product.');
  }

  const result = await http.patch<
    UpdateProductResponse,
    UpdateProductObservationRequest
  >(
    `/products/${productId}`,
    { observation },
    {
      baseUrlKey: 'AWISE_SERVICE',
      query: { company_id: companyId },
    }
  );

  if (!result.success) {
    throw new Error('Failed to update product observation');
  }

  return result;
}
