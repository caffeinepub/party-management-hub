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
import { Calendar } from 'lucide-react';
import { useGetAllParties } from '../../hooks/useQueries';
import type { Party } from '../../backend';

interface TodaysVisitsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function TodaysVisitsDialog({ open, onOpenChange }: TodaysVisitsDialogProps) {
  const { data: parties } = useGetAllParties();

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
          <div className="text-center py-12 text-muted-foreground">
            <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium">Feature coming soon</p>
            <p className="text-sm">Visit tracking will be available once backend visit queries are implemented</p>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
