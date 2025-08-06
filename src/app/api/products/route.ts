import { NextRequest, NextResponse } from 'next/server';
import { databaseClient } from '@/lib/database-client';

// GET /api/products - Buscar todos os produtos
export async function GET() {
  try {
    const response = await databaseClient.getAllProducts();
    return NextResponse.json(response);
  } catch (error) {
    console.error('Erro ao buscar produtos:', error);
    return NextResponse.json(
      { success: false, error: 'Erro ao buscar produtos' },
      { status: 500 }
    );
  }
}

// POST /api/products - Criar novo produto
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const response = await databaseClient.createProduct(body);
    return NextResponse.json(response, { status: response.success ? 201 : 400 });
  } catch (error) {
    console.error('Erro ao criar produto:', error);
    return NextResponse.json(
      { success: false, error: 'Erro ao criar produto' },
      { status: 500 }
    );
  }
}
