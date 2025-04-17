import { createClient } from "@/app/lib/supabase/client";
import { createClient as createServerClient } from "@/app/lib/supabase/server";
import { Product } from "@/types/product";
import { useProductStore } from "@/store/useProductStore";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { headers } from "next/headers";

let cachedProducts: Product[] = [];
let fetchPromise: Promise<Product[]> | null = null;
let lastFetchTime = 0;
const CACHE_TTL = 30000;

interface LogInfo {
  timestamp: string;
  userId?: string;
  userEmail?: string;
  sessionId?: string;
  ip?: string;
  info: string;
}

async function getRequestInfo(): Promise<LogInfo> {
  const now = new Date();
  const timestamp = format(now, "dd-MM-yyyy HH:mm:ss", { locale: ptBR });

  let userId: string | undefined;
  let userEmail: string | undefined;
  let sessionId: string | undefined;
  let ip: string | undefined;

  try {
    // Capturar o IP do cliente
    try {
      const headersList = await headers();
      // Tentar obter o IP real considerando proxies
      ip =
        headersList.get("x-forwarded-for")?.split(",")[0] ||
        headersList.get("x-real-ip") ||
        headersList.get("cf-connecting-ip") ||
        headersList.get("true-client-ip") ||
        "IP não disponível";
    } catch (ipError) {
      console.error("Erro ao obter IP do cliente:", ipError);
      ip = "Erro ao capturar IP";
    }

    // Usando o cliente Supabase para server components do Next.js 15
    const supabase = await createServerClient();

    // Obtém os dados do usuário usando a mesma abordagem do middleware
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      userId = user.id;
      userEmail = user.email;

      // Obter dados da sessão
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session) {
        sessionId = session.access_token?.substring(0, 12);
      }
    }
  } catch (error) {
    console.error("Erro ao obter dados do usuário:", error);
  }

  return {
    timestamp,
    userId,
    userEmail,
    sessionId,
    ip,
    info: "",
  };
}

function formatLogInfo(info: LogInfo): string {
  const logParts = [
    `[${info.timestamp}]`,
    info.sessionId ? `[Sessão: ${info.sessionId}]` : "[Sem sessão]",
    info.ip ? `[IP: ${info.ip}]` : "[IP desconhecido]",
    info.userId ? `[UserID: ${info.userId}]` : "[Anônimo]",
    info.userEmail ? `[Email: ${info.userEmail}]` : "",
    `- ${info.info}`,
  ];

  return logParts.filter(Boolean).join(" ");
}

export async function getProdutos(): Promise<Product[]> {
  // Iniciar coleta de informações para log
  const logInfo = await getRequestInfo();

  const storeProducts = useProductStore.getState().products;
  if (storeProducts.length > 0) {
    logInfo.info = "Usando produtos do store global";
    console.log(formatLogInfo(logInfo));
    return storeProducts;
  }

  if (fetchPromise) {
    logInfo.info = "Reutilizando promessa de busca existente";
    console.log(formatLogInfo(logInfo));
    return fetchPromise;
  }

  logInfo.info = "Buscando produtos da API";
  console.log(formatLogInfo(logInfo));

  fetchPromise = fetchProdutosFromAPI();

  try {
    const products = await fetchPromise;
    lastFetchTime = Date.now();

    // Log com informações sobre os resultados obtidos
    const resultInfo = await getRequestInfo();
    resultInfo.info = `Busca concluída - ${
      products.length
    } produtos encontrados. Produtos retornados: ${products
      .map((product) => product.lote_do_produto)
      .join(", ")}`;
    console.log(formatLogInfo(resultInfo));

    return products;
  } catch (error) {
    // Log detalhado em caso de erro
    const errorInfo = await getRequestInfo();
    errorInfo.info = `Erro ao buscar produtos: ${
      error instanceof Error ? error.message : "Erro desconhecido"
    }`;
    console.error(formatLogInfo(errorInfo));
    throw error;
  } finally {
    fetchPromise = null;
  }
}

async function fetchProdutosFromAPI(): Promise<Product[]> {
  try {
    const supabaseClient = createClient();
    const { data, error } = await supabaseClient.from("produtos").select("*");

    if (error) throw error;

    cachedProducts = data || [];

    if (cachedProducts.length > 0) {
      console.log(
        `Atualizando store com ${cachedProducts.length} produtos da API`
      );
      useProductStore.getState().setProducts(cachedProducts);
    }

    return cachedProducts;
  } catch (error) {
    console.error("Erro no serviço de produtos:", error);
    return [];
  }
}

export function invalidateProductsCache() {
  console.log("Cache de produtos invalidado");
  cachedProducts = [];
  lastFetchTime = 0;
}
