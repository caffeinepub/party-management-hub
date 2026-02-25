import { useCallback, useMemo, memo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { X, MapPin, ExternalLink, User, Calendar } from 'lucide-react';
import PhoneLink from '../common/PhoneLink';
import EmailLink from '../common/EmailLink';
import { format } from 'date-fns';
import type { Party, Visit } from '../../backend';
import { useNavigate } from '@tanstack/react-router';

interface PartyDetailSidebarProps {
  party: Party;
  visits: Visit[];
  onClose: () => void;
  onNavigateToParty: (partyId: string) => void;
  onOpenInMap: (lat: number, lng: number) => void;
}

function PartyDetailSidebar({ party, visits, onClose, onNavigateToParty, onOpenInMap }: PartyDetailSidebarProps) {
  // Memoize sorted visits
  const sortedVisits = useMemo(() => {
    return [...visits].sort((a, b) => Number(b.visitDate - a.visitDate));
  }, [visits]);

  const recentVisits = useMemo(() => sortedVisits.slice(0, 5), [sortedVisits]);

  const latestVisitWithLocation = useMemo(() => {
    return sortedVisits.find(v => v.location);
  }, [sortedVisits]);

  const handleViewProfile = useCallback(() => {
    onNavigateToParty(party.id.toString());
  }, [onNavigateToParty, party.id]);

  const handleOpenMap = useCallback(() => {
    if (latestVisitWithLocation?.location) {
      onOpenInMap(
        latestVisitWithLocation.location.latitude,
        latestVisitWithLocation.location.longitude
      );
    }
  }, [latestVisitWithLocation, onOpenInMap]);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-lg break-words flex-1">{party.name}</CardTitle>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="flex-shrink-0 h-8 w-8"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 overflow-auto space-y-4">
        {/* Contact Information */}
        <div className="space-y-2">
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <User className="h-4 w-4" />
            Contact Information
          </h3>
          <div className="space-y-1 text-sm">
            <p className="text-muted-foreground">
              <span className="font-medium">Contact:</span> {party.contactPerson}
            </p>
            <div className="break-all">
              <EmailLink email={party.email} />
            </div>
            <div>
              <PhoneLink phone={party.phone} />
            </div>
            {party.address && (
              <div className="flex items-start gap-2 pt-1">
                <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                <p className="text-xs text-muted-foreground break-words">{party.address}</p>
              </div>
            )}
          </div>
        </div>

        <Separator />

        {/* Financial Information */}
        <div className="space-y-2">
          <h3 className="text-sm font-semibold">Financial Details</h3>
          <div className="bg-muted/50 rounded-lg p-3">
            <p className="text-xs text-muted-foreground">Due Amount</p>
            <p className="text-2xl font-bold text-primary">₹{party.dueAmount.toFixed(2)}</p>
          </div>
        </div>

        <Separator />

        {/* Recent Visits */}
        <div className="space-y-2">
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Recent Visits ({visits.length})
          </h3>
          <div className="space-y-2">
            {recentVisits.length > 0 ? (
              recentVisits.map((visit) => (
                <div
                  key={visit.id.toString()}
                  className="bg-muted/30 rounded-lg p-3 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="outline" className="text-xs">
                      {visit.visitType}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(Number(visit.visitDate) / 1_000_000), 'MMM dd, yyyy')}
                    </span>
                  </div>
                  {visit.paymentAmount > 0 && (
                    <p className="text-sm font-semibold text-success">
                      Payment: ₹{visit.paymentAmount.toFixed(2)}
                    </p>
                  )}
                  {visit.notes && (
                    <p className="text-xs text-muted-foreground line-clamp-2">{visit.notes}</p>
                  )}
                  {visit.location && (
                    <p className="text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3 inline mr-1" />
                      {visit.location.latitude.toFixed(4)}, {visit.location.longitude.toFixed(4)}
                    </p>
                  )}
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No visits recorded</p>
            )}
          </div>
        </div>

        <Separator />

        {/* Actions */}
        <div className="space-y-2">
          <Button
            variant="outline"
            className="w-full min-h-[44px]"
            onClick={handleViewProfile}
          >
            View Full Profile
          </Button>
          {latestVisitWithLocation && (
            <Button
              variant="default"
              className="w-full min-h-[44px]"
              onClick={handleOpenMap}
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              Open in Map
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default memo(PartyDetailSidebar);
