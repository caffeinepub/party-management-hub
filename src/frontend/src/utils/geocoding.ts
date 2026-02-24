import { useGeocodingCache } from '../hooks/useGeocodingCache';

// In-memory fallback cache for when localStorage is unavailable
const memoryCache = new Map<string, { lat: number; lng: number } | null>();

export async function geocodeAddress(
  address: string,
  cacheHooks?: ReturnType<typeof useGeocodingCache>
): Promise<{ lat: number; lng: number } | null> {
  if (!address || address.trim() === '') {
    return null;
  }

  const cacheKey = address.toLowerCase().trim();

  // Try persistent cache first (if hooks provided)
  if (cacheHooks) {
    const cached = cacheHooks.get(cacheKey);
    if (cached) {
      return cached;
    }
  }

  // Try memory cache as fallback
  if (memoryCache.has(cacheKey)) {
    return memoryCache.get(cacheKey)!;
  }

  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`,
      {
        headers: {
          'User-Agent': 'PartyManagementHub/1.0',
        },
      }
    );

    if (!response.ok) {
      const nullResult = null;
      memoryCache.set(cacheKey, nullResult);
      if (cacheHooks) {
        cacheHooks.set(cacheKey, nullResult);
      }
      return nullResult;
    }

    const data = await response.json();
    
    if (data && data.length > 0) {
      const result = {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon),
      };
      memoryCache.set(cacheKey, result);
      if (cacheHooks) {
        cacheHooks.set(cacheKey, result);
      }
      return result;
    }

    const nullResult = null;
    memoryCache.set(cacheKey, nullResult);
    if (cacheHooks) {
      cacheHooks.set(cacheKey, nullResult);
    }
    return nullResult;
  } catch (error) {
    console.error('Geocoding error:', error);
    const nullResult = null;
    memoryCache.set(cacheKey, nullResult);
    if (cacheHooks) {
      cacheHooks.set(cacheKey, nullResult);
    }
    return nullResult;
  }
}
