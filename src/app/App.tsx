import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { RouterProvider } from "react-router";

import { ApiError } from "@/api/client";
import { SessionProvider } from "@/auth/SessionProvider";
import { StepUpProvider } from "@/auth/StepUpProvider";
import { Toaster } from "@/components/Toast/Toaster";
import { I18nProvider } from "@/i18n/I18nProvider";
import { ThemeProvider } from "@/theme/ThemeProvider";

import { createRouter as createBrowserAppRouter } from "./router";

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: true,
        // Don't retry what won't change (no access, not found, bad input).
        retry: (failureCount, error) =>
          failureCount < 2 && !(error instanceof ApiError && error.status >= 400 && error.status < 500),
      },
    },
  });
}

interface AppProps {
  /** The browser router by default; the preview passes an in-memory one. */
  createRouter?: typeof createBrowserAppRouter;
  children?: ReactNode;
}

export function App({ createRouter = createBrowserAppRouter, children }: AppProps) {
  const [queryClient] = useState(createQueryClient);
  const [router] = useState(createRouter);
  return (
    <ThemeProvider>
      <I18nProvider>
        <QueryClientProvider client={queryClient}>
          <Toaster>
            <SessionProvider>
              <StepUpProvider>
                <RouterProvider router={router} />
                {children}
              </StepUpProvider>
            </SessionProvider>
          </Toaster>
        </QueryClientProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}
