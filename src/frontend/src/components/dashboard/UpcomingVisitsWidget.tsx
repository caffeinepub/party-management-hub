import { useNavigate } from '@tanstack/react-router';
import { useGetUpcomingVisits } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Calendar, CheckCircle2, Phone } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

export default function UpcomingVisitsWidget() {
  const { data: upcomingVisits = [], isLoading } = useGetUpcomingVisits();
  const navigate = useNavigate();

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1_000_000);
    return format(date, 'MMM dd, yyyy');
  };

  // Sort by next visit date (earliest first)
  const sortedVisits = [...upcomingVisits].sort((a, b) => {
    const dateA = a[0].nextVisitDate ? Number(a[0].nextVisitDate) : Number.MAX_SAFE_INTEGER;
    const dateB = b[0].nextVisitDate ? Number(b[0].nextVisitDate) : Number.MAX_SAFE_INTEGER;
    return dateA - dateB;
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Upcoming Visits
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
          Upcoming Visits
        </CardTitle>
      </CardHeader>
      <CardContent>
        {sortedVisits.length === 0 ? (
          <div className="text-center py-8">
            <CheckCircle2 className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm font-medium mb-1">Great job! All caught up</p>
            <p className="text-xs text-muted-foreground">No upcoming visits scheduled</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sortedVisits.map(([party, isOverdue]) => (
              <div
                key={party.id.toString()}
                onClick={() => navigate({ to: `/parties/${party.id.toString()}` })}
                className={cn(
                  'p-3 rounded-lg border cursor-pointer transition-colors hover:bg-muted/50',
                  isOverdue && 'bg-destructive/10 border-destructive/30'
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{party.name}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {party.contactPerson}
                    </p>
                    {party.nextVisitDate && (
                      <p className={cn(
                        "text-sm font-semibold mt-1",
                        isOverdue ? "text-destructive" : "text-foreground"
                      )}>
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
                    {isOverdue && (
                      <Badge variant="destructive" className="text-xs">
                        Overdue
                      </Badge>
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
