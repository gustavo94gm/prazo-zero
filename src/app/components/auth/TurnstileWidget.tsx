"use client";

import { useRef, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useTurnstile } from "@/app/providers/TurnstileProvider";
import { LuCircleAlert } from "react-icons/lu";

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
  onTokenChange?: (token: string | undefined) => void;
  className?: string;
  refreshToken?: boolean; // Prop para forçar refresh do token
  showSuccessToast?: boolean; // Nova prop para controlar se o toast de sucesso será exibido
  widgetSize?: "compact" | "normal" | "custom"; // Tamanho do widget
  theme?: "light" | "dark" | "auto"; // Tema do widget
}

// Mantenha o ID do widget global para evitar duplicação
let globalWidgetId: string | null = null;

export function TurnstileWidget({
  onTokenChange,
  className = "",
  refreshToken = false,
  showSuccessToast = false,
  widgetSize = "normal",
  theme = "light",
}: TurnstileProps) {
  const turnstileRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [widgetId, setWidgetId] = useState<string | null>(null);
  const [isScriptLoaded, setIsScriptLoaded] = useState(false);
  const [isWidgetRendered, setIsWidgetRendered] = useState(false);
  const { setToken, isVerified } = useTurnstile();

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
          onTokenChange?.(token);
          setToken(token);
          // Exibe o toast de sucesso apenas se showSuccessToast for true
          if (showSuccessToast) {
            toast.success("Verificação concluída com sucesso!");
          }
        },
        "expired-callback": () => {
          onTokenChange?.(undefined);
          setToken(undefined);
          toast.error("Verificação expirada. Por favor, tente novamente.");
        },
        "error-callback": () => {
          onTokenChange?.(undefined);
          setToken(undefined);
          toast.error("Erro ao verificar que você é humano. Tente novamente.");
        },
        theme: theme,
        size: widgetSize === "custom" ? "normal" : widgetSize, // Tamanho do widget (compact ou normal)
      });

      widgetIdRef.current = newWidgetId;
      setWidgetId(newWidgetId);
      globalWidgetId = newWidgetId;
      setIsWidgetRendered(true);

      console.log("Turnstile renderizado com ID:", newWidgetId);
    } catch (error) {
      console.error("Erro ao renderizar Turnstile:", error);
    }

    setTimeout(() => {
      if (turnstileRef.current) {
        const iframes = turnstileRef.current.querySelectorAll("iframe");
        iframes.forEach((iframe) => {
          const parentDiv = iframe.parentElement;
          if (parentDiv) {
            parentDiv.style.overflow = "hidden";
            parentDiv.style.borderRadius = "0.375rem";
          }
        });
      }
    }, 300);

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
  }, [
    isScriptLoaded,
    onTokenChange,
    isWidgetRendered,
    setToken,
    showSuccessToast,
    widgetSize,
    theme,
    widgetId,
  ]);

  // Adicionando useEffect para resetar o widget quando refreshToken mudar
  useEffect(() => {
    if (refreshToken && widgetId && window.turnstile && isWidgetRendered) {
      try {
        console.log("Forçando refresh do token Turnstile");
        window.turnstile.reset(widgetId);
        onTokenChange?.(undefined); // Limpa o token atual
        setToken(undefined);
      } catch (e) {
        console.error("Erro ao resetar widget:", e);
      }
    }
  }, [refreshToken, widgetId, onTokenChange, isWidgetRendered, setToken]);

  // Limpa o widget quando o componente for desmontado
  useEffect(() => {
    const currentWidgetId = widgetIdRef.current;
    return () => {
      if (currentWidgetId && window.turnstile) {
        try {
          window.turnstile.reset(currentWidgetId);
          if (window.turnstile.remove) {
            window.turnstile.remove(currentWidgetId);
          }
          globalWidgetId = null;
          setIsWidgetRendered(false);
        } catch (e) {
          console.error("Erro ao desmontar widget:", e);
        }
      }
    };
  }, [setIsWidgetRendered]);

  return (
    <div className="space-y-2">
      <div
        ref={turnstileRef}
        id="turnstile-container"
        className={`flex justify-center items-center my-4 ${className}`}
        style={{
          minHeight: widgetSize === "compact" ? "65px" : "70px",
          width: "auto",
          transition: "all 0.3s ease",
        }}
      />

      {!isVerified && (
        <div className="flex items-center gap-2 text-amber-600 bg-amber-50 px-3 py-2 rounded-md text-sm">
          <LuCircleAlert size={16} />
          <span>Você precisa verificar que não é um robô para prosseguir.</span>
        </div>
      )}
    </div>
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
