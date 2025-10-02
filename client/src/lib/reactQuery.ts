import { QueryClient } from '@tanstack/react-query';

// Create a client with optimized defaults
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Cache data for 5 minutes
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)

      // Retry failed requests
      retry: 1,
      retryDelay: 1000,

      // Refetch options
      refetchOnWindowFocus: false, // Don't refetch on window focus
      refetchOnReconnect: true, // Refetch on reconnect
      refetchOnMount: false, // Don't refetch on mount if data is fresh
    },
    mutations: {
      // Retry mutations once on failure
      retry: 1,
    },
  },
});

// Query keys for type safety and consistency
export const queryKeys = {
  employees: {
    all: ['employees'] as const,
    filtered: (filters: Record<string, string | undefined>) => ['employees', 'filtered', filters] as const,
    detail: (id: string) => ['employees', 'detail', id] as const,
  },
  companies: {
    all: ['companies'] as const,
    detail: (id: string) => ['companies', 'detail', id] as const,
  },
  shifts: {
    all: ['shifts'] as const,
    detail: (id: string) => ['shifts', 'detail', id] as const,
  },
  analytics: {
    all: ['analytics'] as const,
  },
  leave: {
    all: ['leave'] as const,
    summary: ['leave', 'summary'] as const,
  },
} as const;
