import { useMemo } from 'react';
import type { Visit } from '../backend';

interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

export function useVisibleMarkers(visits: Visit[], bounds: MapBounds | null) {
  return useMemo(() => {
    if (!bounds) return visits;

    const buffer = 0.1;
    return visits.filter((visit) => {
      if (!visit.location) return false;
      
      const { latitude, longitude } = visit.location;
      return (
        latitude >= bounds.south - buffer &&
        latitude <= bounds.north + buffer &&
        longitude >= bounds.west - buffer &&
        longitude <= bounds.east + buffer
      );
    });
  }, [visits, bounds]);
}
