import { NextRequest, NextResponse } from 'next/server';
import { databaseClient } from '@/lib/database-client';

// GET /api/products/expired - Produtos vencidos
export async function GET() {
  try {
    const response = await databaseClient.getExpiredProducts();
    return NextResponse.json(response);
  } catch (error) {
    console.error('Erro ao buscar produtos vencidos:', error);
    return NextResponse.json(
      { success: false, error: 'Erro ao buscar produtos vencidos' },
      { status: 500 }
    );
  }
}
