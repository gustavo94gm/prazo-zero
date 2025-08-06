import { NextRequest, NextResponse } from 'next/server';
import { databaseClient } from '@/lib/database-client';

// GET /api/products/ean/[ean] - Buscar produtos por EAN
export async function GET(
  request: NextRequest,
  { params }: { params: { ean: string } }
) {
  try {
    const { ean } = params;
    const response = await databaseClient.getProductsByEan(ean);
    return NextResponse.json(response);
  } catch (error) {
    console.error('Erro ao buscar produtos por EAN:', error);
    return NextResponse.json(
      { success: false, error: 'Erro ao buscar produtos por EAN' },
      { status: 500 }
    );
  }
}
