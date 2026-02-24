import { lazy, Suspense, useState, useEffect, useMemo, useCallback } from 'react';
import { useGetAllParties, useGetVisitsByDateRange, useTodaysVisits } from '../hooks/useQueries';
import { useNavigate } from '@tanstack/react-router';
import { Loader2, MapPin, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import PhoneLink from '../components/common/PhoneLink';
import EmailLink from '../components/common/EmailLink';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import type { Party, Visit } from '../backend';
import type { DateRange } from 'react-day-picker';

// Lazy load heavy components
const MapStatistics = lazy(() => import('../components/map/MapStatistics'));
const MapFilters = lazy(() => import('../components/map/MapFilters'));
const PartyDetailSidebar = lazy(() => import('../components/map/PartyDetailSidebar'));

function MapStatisticsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <Skeleton key={i} className="h-24 rounded-lg" />
      ))}
    </div>
  );
}

function MapFiltersSkeleton() {
  return (
    <div className="rounded-lg border bg-card">
      <div className="p-6">
        <Skeleton className="h-32 w-full" />
      </div>
    </div>
  );
}

function MapView() {
  const { data: allParties = [], isLoading: partiesLoading } = useGetAllParties();
  const navigate = useNavigate();
  
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [selectedVisitTypes, setSelectedVisitTypes] = useState<string[]>([]);
  const [selectedParty, setSelectedParty] = useState<Party | null>(null);
  const [mapCenter, setMapCenter] = useState({ lat: 0, lng: 0 });
  const [showStatistics, setShowStatistics] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [isTodayFilter, setIsTodayFilter] = useState(false);

  // Calculate date range for query (default to last 30 days if not set)
  const queryDateRange = useMemo(() => {
    if (dateRange?.from && dateRange?.to) {
      return {
        start: BigInt(dateRange.from.getTime() * 1_000_000),
        end: BigInt(dateRange.to.getTime() * 1_000_000),
      };
    }
    // Default to last 30 days
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 30);
    return {
      start: BigInt(start.getTime() * 1_000_000),
      end: BigInt(end.getTime() * 1_000_000),
    };
  }, [dateRange]);

  // Fetch visits from backend - use today's visits if today filter is active
  const { data: todaysVisits = [], isLoading: todaysVisitsLoading } = useTodaysVisits();
  const { data: dateRangeVisits = [], isLoading: dateRangeVisitsLoading } = useGetVisitsByDateRange(
    isTodayFilter ? undefined : queryDateRange.start,
    isTodayFilter ? undefined : queryDateRange.end
  );

  // Select the appropriate visits based on filter mode
  const allVisits = useMemo(() => {
    return isTodayFilter ? todaysVisits : dateRangeVisits;
  }, [isTodayFilter, todaysVisits, dateRangeVisits]);

  const visitsLoading = isTodayFilter ? todaysVisitsLoading : dateRangeVisitsLoading;

  // Filter visits by selected visit types
  const filteredVisits = useMemo(() => {
    if (selectedVisitTypes.length === 0) {
      return allVisits;
    }
    return allVisits.filter((visit) => selectedVisitTypes.includes(visit.visitType));
  }, [allVisits, selectedVisitTypes]);

  // Get parties with locations from filtered visits
  const partiesWithLocations = useMemo(() => {
    const partyMap = new Map<string, Party>();
    
    filteredVisits.forEach((visit) => {
      if (visit.location) {
        const party = allParties.find((p) => p.id === visit.partyId);
        if (party) {
          partyMap.set(party.id.toString(), party);
        }
      }
    });
    
    return Array.from(partyMap.values());
  }, [filteredVisits, allParties]);

  // Get available visit types from all visits
  const availableVisitTypes = useMemo(() => {
    const types = new Set<string>();
    allVisits.forEach((visit) => {
      if (visit.visitType) {
        types.add(visit.visitType);
      }
    });
    return Array.from(types);
  }, [allVisits]);

  // Get dates with visits for highlighting
  const datesWithVisits = useMemo(() => {
    const dates = new Set<string>();
    allVisits.forEach((visit) => {
      const date = new Date(Number(visit.visitDate) / 1_000_000);
      dates.add(date.toDateString());
    });
    return Array.from(dates).map((dateStr) => new Date(dateStr));
  }, [allVisits]);

  // Defer loading of statistics and filters
  useEffect(() => {
    if (!partiesLoading && !visitsLoading) {
      const timer = setTimeout(() => {
        setShowStatistics(true);
        setShowFilters(true);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [partiesLoading, visitsLoading]);

  const openInMap = useCallback((lat: number, lng: number) => {
    const url = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}&zoom=15`;
    window.open(url, '_blank');
  }, []);

  const isLoading = partiesLoading || visitsLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[600px]">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading map data...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">Party Locations Map</h1>
        <p className="text-muted-foreground">
          Interactive map showing parties with recorded visit locations
        </p>
      </div>

      {/* Statistics - Lazy loaded */}
      {showStatistics && (
        <div className="mb-6">
          <Suspense fallback={<MapStatisticsSkeleton />}>
            <MapStatistics visits={filteredVisits} />
          </Suspense>
        </div>
      )}

      {/* Filters - Lazy loaded */}
      {showFilters && (
        <div className="mb-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Filters</CardTitle>
            </CardHeader>
            <CardContent>
              <Suspense fallback={<MapFiltersSkeleton />}>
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
              </Suspense>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Map Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map Area */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Party Locations
                {isTodayFilter && (
                  <Badge variant="default" className="ml-2">
                    Today
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {partiesWithLocations.length === 0 ? (
                <div className="text-center py-12">
                  <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No locations found</h3>
                  <p className="text-muted-foreground mb-4">
                    {allVisits.length === 0
                      ? isTodayFilter
                        ? 'No visits scheduled for today.'
                        : 'No visits recorded in the selected date range.'
                      : 'No visits with location data match your current filters.'}
                  </p>
                  {selectedVisitTypes.length > 0 && (
                    <Button
                      variant="outline"
                      onClick={() => setSelectedVisitTypes([])}
                    >
                      Clear visit type filters
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="text-sm text-muted-foreground">
                    Showing {partiesWithLocations.length} {partiesWithLocations.length === 1 ? 'party' : 'parties'} with location data
                    {isTodayFilter && ' for today'}
                  </div>
                  
                  {/* Party list with location links */}
                  <div className="space-y-2 max-h-[600px] overflow-y-auto">
                    {partiesWithLocations.map((party) => {
                      const partyVisits = filteredVisits.filter((v) => v.partyId === party.id && v.location);
                      const latestVisit = partyVisits.sort((a, b) => 
                        Number(b.visitDate) - Number(a.visitDate)
                      )[0];
                      
                      if (!latestVisit?.location) return null;
                      
                      return (
                        <Card key={party.id.toString()} className="hover:bg-accent/50 transition-colors">
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <h4 className="font-semibold truncate">{party.name}</h4>
                                  <Badge variant={party.status === 'Active' ? 'default' : 'secondary'}>
                                    {party.status}
                                  </Badge>
                                </div>
                                <p className="text-sm text-muted-foreground mb-2">
                                  {party.contactPerson}
                                </p>
                                <div className="flex flex-wrap gap-2 text-sm">
                                  <PhoneLink phone={party.phone} />
                                  <EmailLink email={party.email} />
                                </div>
                                <p className="text-xs text-muted-foreground mt-2">
                                  {partyVisits.length} {partyVisits.length === 1 ? 'visit' : 'visits'} recorded
                                </p>
                              </div>
                              <div className="flex flex-col gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => openInMap(
                                    latestVisit.location!.latitude,
                                    latestVisit.location!.longitude
                                  )}
                                >
                                  <ExternalLink className="h-4 w-4 mr-1" />
                                  Open Map
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setSelectedParty(party)}
                                >
                                  View Details
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          {selectedParty ? (
            <Suspense fallback={<Skeleton className="h-[600px] rounded-lg" />}>
              <PartyDetailSidebar
                party={selectedParty}
                visits={filteredVisits.filter((v) => v.partyId === selectedParty.id)}
                onClose={() => setSelectedParty(null)}
                onNavigateToParty={(partyId) => {
                  navigate({ to: `/parties/${partyId}` });
                }}
                onOpenInMap={openInMap}
              />
            </Suspense>
          ) : (
            <Card>
              <CardContent className="p-6 text-center">
                <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-semibold mb-2">Select a party</h3>
                <p className="text-sm text-muted-foreground">
                  Click "View Details" on any party to see their visit history and location information
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

export default MapView;
