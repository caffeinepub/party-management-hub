import { useState, useMemo, Suspense, lazy, useCallback } from 'react';
import { useGetVisitsByDateRange, useGetAllParties } from '../hooks/useQueries';
import MapFilters from '../components/map/MapFilters';
import MapStatistics from '../components/map/MapStatistics';
import PartyDetailSidebar from '../components/map/PartyDetailSidebar';
import { Skeleton } from '@/components/ui/skeleton';
import { MapPin } from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';
import type { Visit } from '../backend';
import type { DateRange } from 'react-day-picker';

const VisitMap = lazy(() => import('../components/map/VisitMap'));

function MapSkeleton() {
  return (
    <div className="w-full h-full rounded-lg overflow-hidden" style={{ minHeight: '400px' }}>
      <Skeleton className="w-full h-full" style={{ minHeight: '400px' }} />
    </div>
  );
}

export default function MapView() {
  const navigate = useNavigate();

  // Filter state — kept as individual pieces to match MapFilters props
  const [selectedVisitTypes, setSelectedVisitTypes] = useState<string[]>([]);
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [isTodayFilter, setIsTodayFilter] = useState(false);
  const [selectedPartyId, setSelectedPartyId] = useState<bigint | null>(null);

  // Compute date range for query
  const { queryStart, queryEnd } = useMemo(() => {
    if (isTodayFilter) {
      const now = new Date();
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
      const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
      return {
        queryStart: BigInt(start.getTime()) * 1_000_000n,
        queryEnd: BigInt(end.getTime()) * 1_000_000n,
      };
    }
    if (dateRange?.from) {
      // Use 'from' date as start-of-day
      const start = new Date(dateRange.from);
      start.setHours(0, 0, 0, 0);

      // If 'to' is set and different from 'from', use it; otherwise use same day as end-of-day
      const endDate = dateRange.to ? new Date(dateRange.to) : new Date(dateRange.from);
      endDate.setHours(23, 59, 59, 999);

      return {
        queryStart: BigInt(start.getTime()) * 1_000_000n,
        queryEnd: BigInt(endDate.getTime()) * 1_000_000n,
      };
    }
    // Default: last 30 days
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    const start = new Date();
    start.setDate(start.getDate() - 30);
    start.setHours(0, 0, 0, 0);
    return {
      queryStart: BigInt(start.getTime()) * 1_000_000n,
      queryEnd: BigInt(end.getTime()) * 1_000_000n,
    };
  }, [isTodayFilter, dateRange]);

  const { data: visits = [], isLoading: visitsLoading } = useGetVisitsByDateRange(queryStart, queryEnd);
  const { data: parties = [], isLoading: partiesLoading } = useGetAllParties();

  const filteredVisits = useMemo<Visit[]>(() => {
    if (selectedVisitTypes.length === 0) return visits as Visit[];
    return (visits as Visit[]).filter((v) => selectedVisitTypes.includes(v.visitType));
  }, [visits, selectedVisitTypes]);

  // Dates with visits for calendar highlighting
  const datesWithVisits = useMemo(() => {
    const seen = new Set<string>();
    const result: Date[] = [];
    (visits as Visit[]).forEach((v) => {
      const d = new Date(Number(v.visitDate) / 1_000_000);
      const key = d.toDateString();
      if (!seen.has(key)) {
        seen.add(key);
        result.push(d);
      }
    });
    return result;
  }, [visits]);

  // Available visit types from fetched visits
  const availableVisitTypes = useMemo(() => {
    const types = new Set<string>();
    (visits as Visit[]).forEach((v) => { if (v.visitType) types.add(v.visitType); });
    return Array.from(types);
  }, [visits]);

  // Selected party object for sidebar
  const selectedParty = useMemo(() => {
    if (selectedPartyId === null) return null;
    return parties.find((p) => p.id === selectedPartyId) ?? null;
  }, [selectedPartyId, parties]);

  const handleNavigateToParty = useCallback((partyId: string) => {
    navigate({ to: `/parties/${partyId}` });
  }, [navigate]);

  const handleOpenInMap = useCallback((lat: number, lng: number) => {
    const url = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}&zoom=15`;
    window.open(url, '_blank');
  }, []);

  const isLoading = visitsLoading || partiesLoading;

  return (
    <div className="flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-center gap-2">
        <MapPin className="h-5 w-5 text-primary" />
        <h1 className="text-xl font-bold text-foreground">Visit Map</h1>
        <span className="ml-auto text-xs text-muted-foreground">
          {filteredVisits.length} visit{filteredVisits.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Filters */}
      <MapFilters
        visitTypes={availableVisitTypes}
        selectedVisitTypes={selectedVisitTypes}
        onVisitTypesChange={setSelectedVisitTypes}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        highlightedDates={datesWithVisits}
        isTodayFilter={isTodayFilter}
        onTodayFilterChange={setIsTodayFilter}
      />

      {/* Statistics */}
      <MapStatistics visits={filteredVisits} />

      {/* Main content: map + sidebar */}
      <div className="flex gap-4" style={{ height: '500px' }}>
        {/* Map — explicit height so Leaflet can measure the container */}
        <div
          className="flex-1 min-w-0 rounded-lg overflow-hidden border border-border shadow-sm"
          style={{ position: 'relative', height: '500px' }}
        >
          {isLoading ? (
            <MapSkeleton />
          ) : (
            <Suspense fallback={<MapSkeleton />}>
              <VisitMap
                visits={filteredVisits}
                parties={parties}
                selectedPartyId={selectedPartyId}
                onMarkerClick={(partyId) => setSelectedPartyId(partyId)}
              />
            </Suspense>
          )}
        </div>

        {/* Sidebar — only shown when a party is selected and found */}
        {selectedParty !== null && (
          <div className="w-80 shrink-0 overflow-y-auto" style={{ height: '500px' }}>
            <PartyDetailSidebar
              party={selectedParty}
              visits={filteredVisits.filter((v) => v.partyId === selectedParty.id)}
              onClose={() => setSelectedPartyId(null)}
              onNavigateToParty={handleNavigateToParty}
              onOpenInMap={handleOpenInMap}
            />
          </div>
        )}
      </div>
    </div>
  );
}
