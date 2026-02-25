import { useEffect, useRef, useCallback, useState } from 'react';
import type { Visit, Party } from '../../backend';
import { filterVisitsWithLocation, getDefaultMapCenter, getMarkerSvg } from '../../utils/mapHelpers';
import { loadLeaflet } from '../../utils/leafletLoader';

declare const L: any;

interface VisitMapProps {
  visits: Visit[];
  parties: Party[];
  selectedPartyId: bigint | null;
  onMarkerClick: (partyId: bigint) => void;
}

export default function VisitMap({ visits, parties, selectedPartyId, onMarkerClick }: VisitMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const [leafletReady, setLeafletReady] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);

  // Load Leaflet via promise-based dynamic loader
  useEffect(() => {
    let cancelled = false;

    loadLeaflet()
      .then(() => {
        if (!cancelled) setLeafletReady(true);
      })
      .catch(() => {
        if (!cancelled) setMapError('Map library failed to load. Please refresh the page.');
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const getPartyName = useCallback(
    (partyId: bigint): string => {
      const party = parties.find((p) => p.id === partyId);
      return party ? party.name : `Party #${partyId}`;
    },
    [parties]
  );

  // Initialize map once Leaflet is ready
  useEffect(() => {
    if (!leafletReady) return;
    if (!mapContainerRef.current) return;
    if (mapRef.current) return; // already initialized

    const validVisits = filterVisitsWithLocation(visits);
    const center = getDefaultMapCenter(validVisits);

    try {
      const container = mapContainerRef.current;

      const map = L.map(container, {
        center,
        zoom: validVisits.length > 0 ? 12 : 5,
        zoomControl: true,
        preferCanvas: false,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map);

      mapRef.current = map;

      // Invalidate size to handle layout shifts
      setTimeout(() => {
        if (mapRef.current) mapRef.current.invalidateSize({ animate: false });
      }, 100);

      setTimeout(() => {
        if (mapRef.current) mapRef.current.invalidateSize({ animate: false });
      }, 500);

    } catch (err) {
      console.error('Failed to initialize Leaflet map:', err);
      setMapError('Failed to initialize map. Please refresh the page.');
    }

    return () => {
      if (mapRef.current) {
        try {
          mapRef.current.remove();
        } catch {
          // ignore cleanup errors
        }
        mapRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leafletReady]);

  // Update markers when visits, parties, or selectedPartyId changes
  useEffect(() => {
    if (!mapRef.current || !leafletReady) return;

    // Remove existing markers
    markersRef.current.forEach((m) => {
      try { m.remove(); } catch { /* ignore */ }
    });
    markersRef.current = [];

    const validVisits = filterVisitsWithLocation(visits);

    if (validVisits.length === 0) return;

    const bounds: [number, number][] = [];

    validVisits.forEach((visit) => {
      if (!visit.location) return;

      const { latitude, longitude } = visit.location;
      const isSelected = selectedPartyId !== null && visit.partyId === selectedPartyId;
      const partyName = getPartyName(visit.partyId);
      const svgStr = getMarkerSvg(visit.visitType, isSelected);
      const iconSize = isSelected ? 36 : 28;

      try {
        const icon = L.divIcon({
          html: svgStr,
          className: '',
          iconSize: [iconSize, iconSize],
          iconAnchor: [iconSize / 2, iconSize],
          popupAnchor: [0, -iconSize],
        });

        const visitDate = new Date(Number(visit.visitDate) / 1_000_000).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        });

        const popupContent = `
          <div style="min-width:160px;font-family:sans-serif;">
            <div style="font-weight:700;font-size:14px;margin-bottom:4px;">${partyName}</div>
            <div style="font-size:12px;color:#666;margin-bottom:2px;">📅 ${visitDate}</div>
            <div style="font-size:12px;color:#666;margin-bottom:2px;">🏷️ ${visit.visitType}</div>
            ${visit.paymentAmount > 0 ? `<div style="font-size:12px;color:#16a34a;font-weight:600;">₹ ${visit.paymentAmount.toLocaleString('en-IN')}</div>` : ''}
            ${visit.notes ? `<div style="font-size:11px;color:#888;margin-top:4px;max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${visit.notes}</div>` : ''}
          </div>
        `;

        const marker = L.marker([latitude, longitude], { icon })
          .addTo(mapRef.current)
          .bindPopup(popupContent);

        marker.on('click', () => {
          onMarkerClick(visit.partyId);
        });

        markersRef.current.push(marker);
        bounds.push([latitude, longitude]);
      } catch (err) {
        console.error('Failed to add marker:', err);
      }
    });

    // Fit bounds if we have markers and no selection
    if (bounds.length > 0 && selectedPartyId === null) {
      try {
        if (bounds.length === 1) {
          mapRef.current.setView(bounds[0], 14);
        } else {
          mapRef.current.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
        }
      } catch {
        // ignore fitBounds errors
      }
    }

    // If a party is selected, pan to its latest visit
    if (selectedPartyId !== null) {
      const selectedVisit = validVisits
        .filter((v) => v.partyId === selectedPartyId)
        .sort((a, b) => Number(b.visitDate) - Number(a.visitDate))[0];

      if (selectedVisit?.location) {
        try {
          mapRef.current.setView(
            [selectedVisit.location.latitude, selectedVisit.location.longitude],
            14,
            { animate: true }
          );
        } catch {
          // ignore setView errors
        }
      }
    }

    // Invalidate size after markers update
    setTimeout(() => {
      if (mapRef.current) {
        mapRef.current.invalidateSize({ animate: false });
      }
    }, 50);

  }, [visits, parties, selectedPartyId, getPartyName, onMarkerClick, leafletReady]);

  const visitsWithLocation = filterVisitsWithLocation(visits);

  if (mapError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-muted/60 rounded-lg" style={{ minHeight: '400px' }}>
        <span className="text-4xl mb-3">⚠️</span>
        <p className="text-destructive font-medium text-sm">{mapError}</p>
        <button
          className="mt-4 px-4 py-2 text-sm rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
          onClick={() => window.location.reload()}
        >
          Refresh Page
        </button>
      </div>
    );
  }

  return (
    <div className="relative w-full" style={{ height: '100%', minHeight: '400px' }}>
      {/* The actual Leaflet map container — must have explicit pixel dimensions */}
      <div
        ref={mapContainerRef}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          minHeight: '400px',
          zIndex: 0,
        }}
      />

      {/* Loading overlay */}
      {!leafletReady && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center bg-muted/80 rounded-lg"
          style={{ zIndex: 10 }}
        >
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-3" />
          <p className="text-muted-foreground text-sm">Loading map…</p>
        </div>
      )}

      {/* Empty state overlay — shown when map is ready but no location data */}
      {leafletReady && visitsWithLocation.length === 0 && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center bg-muted/60 rounded-lg pointer-events-none"
          style={{ zIndex: 10 }}
        >
          <span className="text-4xl mb-3">📍</span>
          <p className="text-muted-foreground font-medium text-sm">No visits with location data</p>
          <p className="text-muted-foreground text-xs mt-1">Add visits with location to see them on the map</p>
        </div>
      )}
    </div>
  );
}
