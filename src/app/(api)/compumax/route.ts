"use server";

import { createClient } from "@/app/lib/supabase/server";
import { NextResponse } from "next/server";

// Interface para o formato dos dados de produtos
interface ProdutoPayload {
  nome_do_produto: string;
  mercado_reference: number;
  data_de_validade_do_produto: string;
  lote_do_produto: string;
  quantidade_em_estoque: number;
  ean: string;
  peso_do_produto: number;
  [key: string]: unknown; // Permite propriedades adicionais para compatibilidade com ProdutoDesconhecido
}

// Tipo para dados não validados que serão convertidos em ProdutoPayload
type ProdutoDesconhecido = Record<string, unknown>;

// Função para validar o formato do produto
function validarProduto(
  produto: ProdutoDesconhecido
): produto is ProdutoPayload {
  return (
    typeof produto.nome_do_produto === "string" &&
    typeof produto.mercado_reference === "number" &&
    typeof produto.data_de_validade_do_produto === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(produto.data_de_validade_do_produto as string) &&
    typeof produto.lote_do_produto === "string" &&
    typeof produto.quantidade_em_estoque === "number" &&
    typeof produto.ean === "string" &&
    typeof produto.peso_do_produto === "number"
  );
}

// Endpoint POST para receber dados dos mercados
export async function POST(request: Request) {
  try {
    // Verificar senha do mercado
    const authHeader = request.headers.get("authorization");
    const mercadoSenha = authHeader?.startsWith("Bearer ")
      ? authHeader.substring(7)
      : null;

    // A senha do mercado deve ser configurada como variável de ambiente
    if (!mercadoSenha || mercadoSenha !== process.env.MERCADO_SENHA_SECRETA) {
      return NextResponse.json(
        { error: "Não autorizado. Credenciais inválidas." },
        { status: 401 }
      );
    }

    // Obter dados da requisição
    const produtos = await request.json();

    // Verificar se os dados são um array
    if (!Array.isArray(produtos)) {
      return NextResponse.json(
        { error: "O formato dos dados deve ser um array de produtos" },
        { status: 400 }
      );
    }

    // Validar cada produto no array
    const produtosInvalidos = produtos.filter(
      (produto) => !validarProduto(produto as ProdutoDesconhecido)
    );
    if (produtosInvalidos.length > 0) {
      return NextResponse.json(
        {
          error: "Formato de dados inválido em alguns produtos",
          detalhes: produtosInvalidos.map((p, index) => ({
            index,
            produto: p,
          })),
        },
        { status: 400 }
      );
    }

    // Conectar ao Supabase usando nossa API key configurada no servidor
    const supabase = await createClient();

    let dadosInseridos;

    try {
      // Inserir dados na tabela "produtos" do Supabase
      const { data, error } = await supabase
        .from("produtos")
        .insert(produtos)
        .select();

      if (error) {
        console.error("Erro ao inserir produtos no Supabase:", error);
        return NextResponse.json(
          { error: "Erro ao processar os produtos", detalhes: error.message },
          { status: 500 }
        );
      }

      // Salvar dados inseridos para uso posterior
      dadosInseridos = data;

      // Registrar sucesso da operação
      console.log(`${produtos.length} produtos inseridos com sucesso`);
    } catch (supabaseError) {
      console.error("Erro na comunicação com Supabase:", supabaseError);
      return NextResponse.json(
        { error: "Erro na comunicação com o banco de dados" },
        { status: 500 }
      );
    }

    // Retornar resposta de sucesso
    return NextResponse.json({
      success: true,
      mensagem: `${produtos.length} produtos inseridos com sucesso`,
      data: dadosInseridos,
    });
  } catch (error) {
    console.error("Erro na API de produtos:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}

// Endpoint para verificação de disponibilidade (opcional)
export async function GET() {
  return NextResponse.json({
    disponivel: true,
    mensagem: "API para envio de produtos disponível",
  });
}
