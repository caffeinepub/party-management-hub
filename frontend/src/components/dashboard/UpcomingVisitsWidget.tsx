import { useCallback, useMemo, memo } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useGetUpcomingVisits } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Calendar, CheckCircle2, Phone } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

function UpcomingVisitsWidget() {
  const { data: upcomingVisits = [], isLoading } = useGetUpcomingVisits();
  const navigate = useNavigate();

  const formatDate = useCallback((timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1_000_000);
    return format(date, 'MMM dd, yyyy');
  }, []);

  // Memoize today's visits calculation
  const todayVisits = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayTime = today.getTime();

    return upcomingVisits.filter(([party]) => {
      if (!party.nextVisitDate) return false;
      
      const visitDate = new Date(Number(party.nextVisitDate) / 1_000_000);
      visitDate.setHours(0, 0, 0, 0);
      const visitTime = visitDate.getTime();
      
      return visitTime === todayTime;
    });
  }, [upcomingVisits]);

  // Memoize sorted visits
  const sortedVisits = useMemo(() => {
    return [...todayVisits].sort((a, b) => {
      const dateA = a[0].nextVisitDate ? Number(a[0].nextVisitDate) : Number.MAX_SAFE_INTEGER;
      const dateB = b[0].nextVisitDate ? Number(b[0].nextVisitDate) : Number.MAX_SAFE_INTEGER;
      return dateA - dateB;
    });
  }, [todayVisits]);

  const handlePartyClick = useCallback((partyId: bigint) => {
    navigate({ to: `/parties/${partyId.toString()}` });
  }, [navigate]);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Today's Visits
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Today's Visits
        </CardTitle>
      </CardHeader>
      <CardContent>
        {sortedVisits.length === 0 ? (
          <div className="text-center py-8">
            <CheckCircle2 className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm font-medium mb-1">No visits scheduled for today</p>
            <p className="text-xs text-muted-foreground">Check back tomorrow or schedule a new visit</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sortedVisits.map(([party]) => (
              <div
                key={party.id.toString()}
                onClick={() => handlePartyClick(party.id)}
                className={cn(
                  'p-3 rounded-lg border cursor-pointer transition-colors hover:bg-muted/50'
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{party.name}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {party.contactPerson}
                    </p>
                    {party.nextVisitDate && (
                      <p className="text-sm font-semibold mt-1 text-foreground">
                        {formatDate(party.nextVisitDate)}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {party.phone && (
                      <a
                        href={`tel:${party.phone}`}
                        onClick={(e) => e.stopPropagation()}
                        className="p-2 rounded-full hover:bg-primary/10 transition-colors"
                        title={`Call ${party.phone}`}
                      >
                        <Phone className="h-4 w-4 text-primary" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default memo(UpcomingVisitsWidget);
