/**
 * Lightweight in-process TTL cache stored on globalThis (survives dev HMR reloads).
 * Eliminates redundant multi-second remote DB round trips on rapid admin tab switches.
 * Every mutating Server Action / API route calls invalidateCache() immediately.
 */
type CacheEntry = {
  value: unknown;
  expiresAt: number;
};

const globalForCache = globalThis as unknown as {
  __portfolioCache?: Map<string, CacheEntry>;
};

function store(): Map<string, CacheEntry> {
  if (!globalForCache.__portfolioCache) {
    globalForCache.__portfolioCache = new Map();
  }
  return globalForCache.__portfolioCache;
}

export async function cached<T>(key: string, ttlMs: number, loader: () => Promise<T>): Promise<T> {
  const map = store();
  const hit = map.get(key);
  if (hit && hit.expiresAt > Date.now()) {
    return hit.value as T;
  }
  const value = await loader();
  map.set(key, { value, expiresAt: Date.now() + ttlMs });
  return value;
}

export function invalidateCache(prefix?: string): void {
  const map = store();
  if (!prefix) {
    map.clear();
    return;
  }
  for (const key of map.keys()) {
    if (key.startsWith(prefix)) {
      map.delete(key);
    }
  }
}
