import { useMemo, useState, useEffect, memo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin, DollarSign, Calendar } from 'lucide-react';
import type { Visit } from '../../backend';

interface MapStatisticsProps {
  visits: Visit[];
}

function MapStatistics({ visits }: MapStatisticsProps) {
  const [isReady, setIsReady] = useState(false);

  // Defer statistics calculation until component is mounted
  useEffect(() => {
    const timer = setTimeout(() => setIsReady(true), 50);
    return () => clearTimeout(timer);
  }, []);

  const statistics = useMemo(() => {
    if (!isReady) {
      return {
        totalVisits: 0,
        totalPayment: 0,
        visitTypeCounts: {},
      };
    }

    const totalVisits = visits.length;
    const totalPayment = visits.reduce((sum, visit) => sum + visit.paymentAmount, 0);
    
    const visitTypeCounts = visits.reduce((acc, visit) => {
      acc[visit.visitType] = (acc[visit.visitType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return { totalVisits, totalPayment, visitTypeCounts };
  }, [visits, isReady]);

  if (!isReady) {
    return <div className="h-24 animate-pulse bg-muted rounded-lg" />;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Calendar className="h-4 w-4 text-primary" />
            Total Visits
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{statistics.totalVisits}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-success" />
            Total Payment
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">₹{statistics.totalPayment.toFixed(2)}</div>
        </CardContent>
      </Card>

      {Object.entries(statistics.visitTypeCounts).slice(0, 2).map(([type, count]) => (
        <Card key={type}>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <MapPin className="h-4 w-4 text-accent" />
              {type}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{String(count)}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default memo(MapStatistics);
