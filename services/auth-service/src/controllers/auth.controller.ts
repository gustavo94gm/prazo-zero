import { FastifyRequest, FastifyReply } from "fastify";
import { auth } from "../config/auth.js";

export const authHandler = async (
  request: FastifyRequest,
  reply: FastifyReply
) => {
  try {
    // Construir URL da requisição
    const url = new URL(request.url, `http://${request.headers.host}`);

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

    // Processar requisição de autenticação
    const response = await auth.handler(authRequest);

    // Enviar resposta para o cliente
    reply.status(response.status);

    // Copiar headers da resposta
    response.headers.forEach((value, key) => {
      reply.header(key, value);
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
