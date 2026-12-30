"use client";

import { useState } from "react";
import { QueryClient, QueryClientProvider, onlineManager } from "@tanstack/react-query";
import { retryDelay, retryRead } from "@/lib/api-client";

// TanStack starts online by default, including when a tab opens offline.
if (typeof window !== "undefined") onlineManager.setOnline(navigator.onLine);

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [client] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        gcTime: 30 * 60_000,
        retry: retryRead,
        retryDelay,
        refetchOnReconnect: "always",
        refetchOnWindowFocus: true,
      },
    },
  }));

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
