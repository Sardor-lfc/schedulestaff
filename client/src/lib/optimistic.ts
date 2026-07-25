import { QueryClient, QueryKey } from '@tanstack/react-query';

type Context<T> = { previous?: T };

// Patch the cache now, undo on failure, refetch when done. Spread into useMutation.
export function optimistic<TData, TVars>(
  client: QueryClient,
  key: QueryKey,
  patch: (current: TData, vars: TVars) => TData
) {
  return {
    onMutate: async (vars: TVars): Promise<Context<TData>> => {
      // stop a running refetch from overwriting our patch
      await client.cancelQueries({ queryKey: key });

      const previous = client.getQueryData<TData>(key);
      if (previous !== undefined) {
        client.setQueryData<TData>(key, patch(previous, vars));
      }
      return { previous };
    },

    onError: (_error: unknown, _vars: TVars, context?: Context<TData>) => {
      if (context?.previous !== undefined) {
        client.setQueryData<TData>(key, context.previous);
      }
    },

    onSettled: () => {
      client.invalidateQueries({ queryKey: key });
    }
  };
}

type Snapshot = { key: QueryKey; data: unknown };

// Same thing when one mutation changes several caches at once.
export function optimisticMany<TVars>(
  client: QueryClient,
  keys: QueryKey[],
  patch: (client: QueryClient, vars: TVars) => void
) {
  return {
    onMutate: async (vars: TVars) => {
      await Promise.all(keys.map((key) => client.cancelQueries({ queryKey: key })));

      const snapshots: Snapshot[] = keys.map((key) => ({ key, data: client.getQueryData(key) }));
      patch(client, vars);

      return { snapshots };
    },

    onError: (_error: unknown, _vars: TVars, context?: { snapshots: Snapshot[] }) => {
      context?.snapshots.forEach(({ key, data }) => {
        if (data !== undefined) client.setQueryData(key, data);
      });
    },

    onSettled: () => {
      keys.forEach((key) => client.invalidateQueries({ queryKey: key }));
    }
  };
}
