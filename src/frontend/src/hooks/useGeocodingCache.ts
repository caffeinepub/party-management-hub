import { useEffect, useState } from 'react';

interface CacheEntry {
  lat: number;
  lng: number;
  timestamp: number;
}

interface CacheStats {
  size: number;
  hitRate: number;
  hits: number;
  misses: number;
}

const CACHE_KEY = 'geocoding_cache';
const CACHE_EXPIRY_DAYS = 30;
const CACHE_EXPIRY_MS = CACHE_EXPIRY_DAYS * 24 * 60 * 60 * 1000;

/**
 * Custom hook to manage persistent geocoding cache with localStorage
 */
export function useGeocodingCache() {
  const [stats, setStats] = useState<CacheStats>({
    size: 0,
    hitRate: 0,
    hits: 0,
    misses: 0,
  });

  // Initialize cache from localStorage
  useEffect(() => {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        const cache = JSON.parse(cached);
        setStats((prev) => ({ ...prev, size: Object.keys(cache).length }));
      }
    } catch (error) {
      console.error('Failed to load geocoding cache:', error);
    }
  }, []);

  // Get from cache
  const get = (address: string): { lat: number; lng: number } | null => {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (!cached) return null;

      const cache: Record<string, CacheEntry> = JSON.parse(cached);
      const key = address.toLowerCase().trim();
      const entry = cache[key];

      if (!entry) {
        setStats((prev) => ({
          ...prev,
          misses: prev.misses + 1,
          hitRate: prev.hits / (prev.hits + prev.misses + 1),
        }));
        return null;
      }

      // Check if entry is expired
      if (Date.now() - entry.timestamp > CACHE_EXPIRY_MS) {
        delete cache[key];
        localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
        setStats((prev) => ({
          ...prev,
          size: Object.keys(cache).length,
          misses: prev.misses + 1,
          hitRate: prev.hits / (prev.hits + prev.misses + 1),
        }));
        return null;
      }

      setStats((prev) => ({
        ...prev,
        hits: prev.hits + 1,
        hitRate: (prev.hits + 1) / (prev.hits + prev.misses + 1),
      }));

      return { lat: entry.lat, lng: entry.lng };
    } catch (error) {
      console.error('Failed to read from geocoding cache:', error);
      return null;
    }
  };

  // Set in cache
  const set = (address: string, coords: { lat: number; lng: number } | null): void => {
    if (!coords) return;

    try {
      const cached = localStorage.getItem(CACHE_KEY);
      const cache: Record<string, CacheEntry> = cached ? JSON.parse(cached) : {};
      const key = address.toLowerCase().trim();

      cache[key] = {
        lat: coords.lat,
        lng: coords.lng,
        timestamp: Date.now(),
      };

      localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
      setStats((prev) => ({ ...prev, size: Object.keys(cache).length }));
    } catch (error) {
      // Handle quota exceeded error
      if (error instanceof DOMException && error.name === 'QuotaExceededError') {
        console.warn('localStorage quota exceeded, clearing old cache entries');
        clearExpired();
      } else {
        console.error('Failed to write to geocoding cache:', error);
      }
    }
  };

  // Clear expired entries
  const clearExpired = (): void => {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (!cached) return;

      const cache: Record<string, CacheEntry> = JSON.parse(cached);
      const now = Date.now();
      let cleared = 0;

      Object.keys(cache).forEach((key) => {
        if (now - cache[key].timestamp > CACHE_EXPIRY_MS) {
          delete cache[key];
          cleared++;
        }
      });

      if (cleared > 0) {
        localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
        setStats((prev) => ({ ...prev, size: Object.keys(cache).length }));
        console.log(`Cleared ${cleared} expired geocoding cache entries`);
      }
    } catch (error) {
      console.error('Failed to clear expired cache entries:', error);
    }
  };

  // Clear all cache
  const clear = (): void => {
    try {
      localStorage.removeItem(CACHE_KEY);
      setStats({ size: 0, hitRate: 0, hits: 0, misses: 0 });
    } catch (error) {
      console.error('Failed to clear geocoding cache:', error);
    }
  };

  return {
    get,
    set,
    clear,
    clearExpired,
    stats,
  };
}
