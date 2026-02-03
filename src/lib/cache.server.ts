import type { CacheEntry } from "@/types";

const CACHE_DURATION = 60 * 1000;

const cache = new Map<string, CacheEntry<unknown>>();

export async function getCachedData<T>(
  key: string,
  publicKey: string,
  fetcher: () => Promise<T>,
  options?: { force?: boolean; ttl?: number },
): Promise<T> {
  const cacheKey = `${key}:${publicKey}`;
  const cached = cache.get(cacheKey) as CacheEntry<T> | undefined;
  const ttl = options?.ttl ?? CACHE_DURATION;

  if (!options?.force && cached && Date.now() - cached.timestamp < ttl) {
    return cached.data;
  }

  const data = await fetcher();

  cache.set(cacheKey, {
    data,
    timestamp: Date.now(),
    publicKey,
  });

  return data;
}

export async function invalidateCache(pattern: string): Promise<void> {
  for (const key of cache.keys()) {
    if (key.includes(pattern)) {
      cache.delete(key);
    }
  }
}

export async function invalidateWalletCache(address: string): Promise<void> {
  for (const key of cache.keys()) {
    if (key.includes(address) && !key.includes("balance-history")) {
      cache.delete(key);
    }
  }
}

export async function invalidateCacheEntry(
  key: string,
  publicKey: string,
): Promise<void> {
  const cacheKey = `${key}:${publicKey}`;
  cache.delete(cacheKey);
}

export async function clearAllCache(): Promise<void> {
  cache.clear();
}

export async function getCacheInfo(
  key: string,
  publicKey: string,
): Promise<{
  exists: boolean;
  age?: number;
  expired?: boolean;
}> {
  const cacheKey = `${key}:${publicKey}`;
  const cached = cache.get(cacheKey);

  if (!cached) {
    return { exists: false };
  }

  const age = Date.now() - cached.timestamp;
  return {
    exists: true,
    age,
    expired: age >= CACHE_DURATION,
  };
}
