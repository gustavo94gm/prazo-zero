"use client";

// This file is deprecated in favor of WebSocketProvider
// Keeping for backward compatibility, but all functionality
// has been moved to WebSocketProvider

interface ProductLogPayload {
  new: Record<string, unknown>;
  old: Record<string, unknown> | null;
  eventType: "INSERT" | "UPDATE" | "DELETE";
}

export type ProductsLogsRealtimeHandler = (payload: ProductLogPayload) => void;

interface MockSubscription {
  channel: null;
  unsubscribe: () => void;
}

// Deprecated function - use WebSocketProvider instead
export function subscribeToProductsLogs(): MockSubscription {
  console.warn("subscribeToProductsLogs is deprecated. Use WebSocketProvider instead.");
  
  // Return a mock subscription for compatibility
  return {
    channel: null,
    unsubscribe: () => {
      console.log("Mock unsubscribe called");
    },
  };
}
