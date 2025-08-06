import { NextRequest, NextResponse } from 'next/server';
import { databaseClient } from '@/lib/database-client';

// GET /api/products/near-expiration - Produtos próximos ao vencimento
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const days = parseInt(searchParams.get('days') || '14', 10);
    
    const response = await databaseClient.getProductsNearExpiration(days);
    return NextResponse.json(response);
  } catch (error) {
    console.error('Erro ao buscar produtos próximos ao vencimento:', error);
    return NextResponse.json(
      { success: false, error: 'Erro ao buscar produtos próximos ao vencimento' },
      { status: 500 }
    );
  }
}
