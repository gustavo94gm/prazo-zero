import { FastifyRequest, FastifyReply } from "fastify";
import { auth } from "../config/auth.js";

export const authHandler = async (
  request: FastifyRequest,
  reply: FastifyReply
) => {
  try {
    // Log da requisição para debug
    request.log.info(`Auth request: ${request.method} ${request.url}`);
    
    // Construir URL da requisição
    const url = new URL(request.url, `http://${request.headers.host}`);
    request.log.info(`Constructed URL: ${url.toString()}`);

    // Converter headers do Fastify para Headers padrão
    const headers = new Headers();
    Object.entries(request.headers).forEach(([key, value]) => {
      if (value) {
        headers.append(key, Array.isArray(value) ? value[0] : value.toString());
      }
    });

    // Preparar body da requisição
    let body = undefined;
    if (request.method !== "GET" && request.method !== "HEAD" && request.body) {
      if (request.headers["content-type"]?.includes("application/json")) {
        body = JSON.stringify(request.body);
      } else {
        body = request.body as string;
      }
    }

    // Criar objeto Request compatível com Fetch API
    const authRequest = new Request(url.toString(), {
      method: request.method,
      headers,
      body,
    });

    request.log.info("Calling Better Auth handler...");
    
    // Processar requisição de autenticação
    const response = await auth.handler(authRequest);
    
    request.log.info(`Better Auth response status: ${response.status}`);

    // Enviar resposta para o cliente
    reply.status(response.status);

    // Always add CORS headers manually for auth responses
    if (request.headers.origin) {
      const allowedOrigins = [
        "http://localhost:3000",
        "http://localhost:3001", 
        "http://localhost:3002"
      ];
      
      if (allowedOrigins.includes(request.headers.origin)) {
        reply.header('Access-Control-Allow-Origin', request.headers.origin);
        reply.header('Access-Control-Allow-Credentials', 'true');
        reply.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
        reply.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Cookie, Set-Cookie, Origin, Accept');
      }
    }

    // Copiar headers da resposta do Better Auth
    response.headers.forEach((value, key) => {
      // Don't overwrite CORS headers that we just set
      const corsHeaders = [
        'access-control-allow-origin',
        'access-control-allow-credentials', 
        'access-control-allow-methods',
        'access-control-allow-headers'
      ];
      
      if (!corsHeaders.includes(key.toLowerCase())) {
        reply.header(key, value);
      }
    });

    // Enviar body da resposta
    if (response.body) {
      const responseBody = await response.text();
      if (response.headers.get("content-type")?.includes("application/json")) {
        try {
          reply.send(JSON.parse(responseBody));
        } catch {
          reply.send(responseBody);
        }
      } else {
        reply.send(responseBody);
      }
    } else {
      reply.send();
    }
  } catch (error) {
    request.log.error("Authentication Error:", error);
    reply.status(500).send({
      error: "Internal authentication error",
      code: "AUTH_FAILURE",
    });
  }
};
