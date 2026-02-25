import { useMemo } from 'react';
import { Link } from '@tanstack/react-router';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Calendar, MapPin, IndianRupee } from 'lucide-react';
import { useGetAllParties, useTodaysVisits } from '../../hooks/useQueries';
import { format } from 'date-fns';

interface TodaysVisitsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function TodaysVisitsDialog({ open, onOpenChange }: TodaysVisitsDialogProps) {
  const { data: parties = [] } = useGetAllParties();
  const { data: todaysVisits = [], isLoading } = useTodaysVisits();

  const visitsWithParties = useMemo(() => {
    return todaysVisits
      .map((visit) => {
        const party = parties.find((p) => p.id === visit.partyId);
        return { visit, party };
      })
      .sort((a, b) => Number(b.visit.visitDate - a.visit.visitDate));
  }, [todaysVisits, parties]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Today's Visits
          </DialogTitle>
          <DialogDescription>
            All visits recorded today with party details and payment information
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh] pr-4">
          {isLoading ? (
            <div className="space-y-3 py-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 w-full rounded-lg" />
              ))}
            </div>
          ) : visitsWithParties.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Calendar className="h-12 w-12 mx-auto mb-4 opacity-40" />
              <p className="text-lg font-medium">No visits today</p>
              <p className="text-sm">No visits have been recorded for today yet.</p>
            </div>
          ) : (
            <div className="space-y-3 py-2">
              {visitsWithParties.map(({ visit, party }) => (
                <div
                  key={visit.id.toString()}
                  className="rounded-lg border bg-card p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      {party ? (
                        <Link
                          to="/parties/$partyId"
                          params={{ partyId: party.id.toString() }}
                          className="font-semibold text-sm hover:underline text-foreground truncate block"
                          onClick={() => onOpenChange(false)}
                        >
                          {party.name}
                        </Link>
                      ) : (
                        <p className="font-semibold text-sm text-muted-foreground">Unknown Party</p>
                      )}
                      {party?.contactPerson && (
                        <p className="text-xs text-muted-foreground">{party.contactPerson}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Badge variant="outline" className="text-xs whitespace-nowrap">
                        {visit.visitType}
                      </Badge>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {format(new Date(Number(visit.visitDate) / 1_000_000), 'hh:mm a')}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-sm">
                    {visit.paymentAmount > 0 && (
                      <span className="flex items-center gap-1 font-semibold text-success">
                        <IndianRupee className="h-3.5 w-3.5" />
                        {visit.paymentAmount.toFixed(2)}
                      </span>
                    )}
                    {visit.location && (
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        Location recorded
                      </span>
                    )}
                  </div>

                  {visit.notes && (
                    <p className="text-xs text-muted-foreground line-clamp-2 border-t pt-2">
                      {visit.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
