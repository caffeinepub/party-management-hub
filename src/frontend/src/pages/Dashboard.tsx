import { Suspense } from 'react';
import KPICards from '../components/dashboard/KPICards';
import UpcomingVisitsWidget from '../components/dashboard/UpcomingVisitsWidget';
import { Skeleton } from '@/components/ui/skeleton';

function KPICardsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
      {[1, 2, 3].map((i) => (
        <div key={i} className="rounded-lg border bg-card">
          <div className="p-6 space-y-4">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-9 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

function UpcomingVisitsWidgetSkeleton() {
  return (
    <div className="rounded-lg border bg-card">
      <div className="p-6">
        <Skeleton className="h-6 w-32 mb-4" />
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  return (
    <div className="space-y-6 md:space-y-8">
      <div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">Dashboard</h1>
        <p className="text-muted-foreground">Manage your parties and track visits</p>
      </div>

      <Suspense fallback={<KPICardsSkeleton />}>
        <KPICards />
      </Suspense>

      <Suspense fallback={<UpcomingVisitsWidgetSkeleton />}>
        <UpcomingVisitsWidget />
      </Suspense>
    </div>
  );
}
