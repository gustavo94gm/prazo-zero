"use client";

import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useCallback,
} from "react";

interface TurnstileContextType {
  isVerified: boolean;
  token: string | undefined;
  setToken: (token: string | undefined) => void;
}

const TurnstileContext = createContext<TurnstileContextType | undefined>(
  undefined
);

interface TurnstileProviderProps {
  children: ReactNode;
}

export function TurnstileProvider({ children }: TurnstileProviderProps) {
  const [token, setToken] = useState<string | undefined>(undefined);

  const handleSetToken = useCallback((newToken: string | undefined) => {
    setToken(newToken);
  }, []);

  const value = {
    isVerified: !!token,
    token,
    setToken: handleSetToken,
  };

  return (
    <TurnstileContext.Provider value={value}>
      {children}
    </TurnstileContext.Provider>
  );
}

export function useTurnstile() {
  const context = useContext(TurnstileContext);
  if (context === undefined) {
    throw new Error("useTurnstile must be used within a TurnstileProvider");
  }
  return context;
}
