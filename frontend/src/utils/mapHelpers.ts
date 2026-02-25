import type { Visit } from '../backend';

export function getMarkerColor(visitType: string): string {
  switch (visitType) {
    case 'By Phone':
      return '#3b82f6'; // blue
    case 'In Shop':
      return '#22c55e'; // green
    default:
      return '#f59e0b'; // amber
  }
}

export function getMarkerSvg(visitType: string, isSelected: boolean): string {
  const color = getMarkerColor(visitType);
  const size = isSelected ? 36 : 28;
  const stroke = '#fff';
  const strokeWidth = isSelected ? 3 : 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${color}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3" fill="${stroke}" stroke="${color}" stroke-width="1.5"/></svg>`;
}

export function getDefaultMapCenter(visits: Visit[]): [number, number] {
  const validVisits = filterVisitsWithLocation(visits);
  if (validVisits.length > 0) {
    const first = validVisits[0];
    if (first.location) {
      return [first.location.latitude, first.location.longitude];
    }
  }
  // Default to India center
  return [20.5937, 78.9629];
}

export function filterVisitsWithLocation(visits: Visit[]): Visit[] {
  return visits.filter((v) => {
    if (!v.location) return false;
    const { latitude, longitude } = v.location;
    if (typeof latitude !== 'number' || typeof longitude !== 'number') return false;
    if (isNaN(latitude) || isNaN(longitude)) return false;
    if (!isFinite(latitude) || !isFinite(longitude)) return false;
    // Filter out clearly invalid coordinates (0,0 is in the ocean off Africa)
    if (latitude === 0 && longitude === 0) return false;
    // Valid lat/lng ranges
    if (latitude < -90 || latitude > 90) return false;
    if (longitude < -180 || longitude > 180) return false;
    return true;
  });
}
