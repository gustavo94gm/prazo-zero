"use client";

import { useRef, useEffect, useState } from "react";
import toast from "react-hot-toast";

// Definindo a interface para o objeto Turnstile global
declare global {
  interface Window {
    turnstile?: {
      render: (
        container: string | HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
          theme?: string;
          size?: string;
        }
      ) => string;
      reset: (widgetId: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

interface TurnstileProps {
  onTokenChange: (token: string | undefined) => void;
  className?: string;
  refreshToken?: boolean; // Nova prop para forçar refresh do token
}

// Mantenha o ID do widget global para evitar duplicação
let globalWidgetId: string | null = null;

export function TurnstileWidget({
  onTokenChange,
  className = "",
  refreshToken = false,
}: TurnstileProps) {
  const turnstileRef = useRef<HTMLDivElement>(null);
  const [widgetId, setWidgetId] = useState<string | null>(null);
  const [isScriptLoaded, setIsScriptLoaded] = useState(false);
  const [isWidgetRendered, setIsWidgetRendered] = useState(false);

  // Carrega o script do Turnstile apenas uma vez
  useEffect(() => {
    // Se o script já estiver carregado, não faça nada
    if (document.getElementById("turnstile-script")) {
      setIsScriptLoaded(true);
      return;
    }

    const script = document.createElement("script");
    script.id = "turnstile-script";
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js";
    script.async = true;
    script.defer = true;

    script.onload = () => {
      setIsScriptLoaded(true);
    };

    document.head.appendChild(script);

    return () => {
      // Não remova o script ao desmontar para evitar recarregamentos desnecessários
    };
  }, []);

  // Renderiza o widget do Turnstile quando o script estiver carregado
  useEffect(() => {
    // Não prossiga se o script não estiver carregado, a referência não existir ou o widget já estiver renderizado
    if (
      !isScriptLoaded ||
      !turnstileRef.current ||
      !window.turnstile ||
      isWidgetRendered
    ) {
      return;
    }

    // Verifica se o elemento já tem um widget do Turnstile
    if (turnstileRef.current.hasChildNodes()) {
      console.log("Container já tem um widget Turnstile, limpando...");

      // Limpa o conteúdo do container
      turnstileRef.current.innerHTML = "";

      // Se houver um ID de widget global, remova-o
      if (globalWidgetId && window.turnstile.remove) {
        try {
          window.turnstile.remove(globalWidgetId);
        } catch (e) {
          console.error("Erro ao remover widget existente:", e);
        }
      }
    }

    // Use a chave do site a partir da variável de ambiente ou defina diretamente se necessário
    const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";

    if (!siteKey) {
      console.error("Chave do site Turnstile não encontrada");
      return;
    }

    try {
      // Renderizar o widget Turnstile
      const newWidgetId = window.turnstile.render(turnstileRef.current, {
        sitekey: siteKey,
        callback: (token) => {
          onTokenChange(token);
        },
        "expired-callback": () => {
          onTokenChange(undefined);
        },
        "error-callback": () => {
          onTokenChange(undefined);
          toast.error("Erro ao verificar que você é humano. Tente novamente.");
        },
        theme: "light", // Tema do widget (light ou dark)
        size: "normal", // Tamanho do widget (compact ou normal)
      });

      setWidgetId(newWidgetId);
      globalWidgetId = newWidgetId;
      setIsWidgetRendered(true);

      console.log("Turnstile renderizado com ID:", newWidgetId);
    } catch (error) {
      console.error("Erro ao renderizar Turnstile:", error);
    }

    // Adicionando estilos personalizados para o iframe do Turnstile
    // após a renderização para garantir que o iframe exista
    setTimeout(() => {
      if (turnstileRef.current) {
        const iframes = turnstileRef.current.querySelectorAll("iframe");
        iframes.forEach((iframe) => {
          // Ajustando o tamanho do iframe para corresponder aos campos de entrada h-11
          iframe.style.height = "44px"; // Equivalente à classe h-11 (44px)
          iframe.style.width = "100%"; // Ocupar toda a largura disponível
          iframe.style.margin = "0 auto"; // Centraliza horizontalmente
          iframe.style.transform = "none"; // Remove a transformação de escala

          // Adiciona uma borda para corresponder aos campos de entrada
          iframe.style.borderRadius = "0.375rem"; // Equivalente a rounded-md
          iframe.style.border = "1px solid #e5e5e5"; // Borda similar aos inputs
        });
      }
    }, 300); // Pequeno delay para garantir que o iframe foi criado

    return () => {
      // Limpar o widget quando o efeito for limpo
      if (widgetId && window.turnstile) {
        try {
          window.turnstile.reset(widgetId);
          if (window.turnstile.remove) {
            window.turnstile.remove(widgetId);
          }
          globalWidgetId = null;
        } catch (e) {
          console.error("Erro ao limpar widget:", e);
        }
      }
    };
  }, [isScriptLoaded, onTokenChange, isWidgetRendered]);

  // Adicionando useEffect para resetar o widget quando refreshToken mudar
  useEffect(() => {
    if (refreshToken && widgetId && window.turnstile && isWidgetRendered) {
      try {
        console.log("Forçando refresh do token Turnstile");
        window.turnstile.reset(widgetId);
        onTokenChange(undefined); // Limpa o token atual
      } catch (e) {
        console.error("Erro ao resetar widget:", e);
      }
    }
  }, [refreshToken, widgetId, onTokenChange, isWidgetRendered]);

  // Limpa o widget quando o componente for desmontado
  useEffect(() => {
    return () => {
      if (widgetId && window.turnstile) {
        try {
          window.turnstile.reset(widgetId);
          if (window.turnstile.remove) {
            window.turnstile.remove(widgetId);
          }
          globalWidgetId = null;
          setIsWidgetRendered(false);
        } catch (e) {
          console.error("Erro ao desmontar widget:", e);
        }
      }
    };
  }, [widgetId]);

  return (
    <div
      ref={turnstileRef}
      id="turnstile-container"
      className={`flex justify-center items-center my-4 ${className}`}
      style={{ minHeight: "70px" }}
    />
  );
}

export function resetTurnstile(widgetId: string) {
  if (typeof window !== "undefined" && window.turnstile && widgetId) {
    try {
      window.turnstile.reset(widgetId);
    } catch (e) {
      console.error("Erro ao resetar Turnstile:", e);
    }
  }
}
