import { useMemo } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Mail, Phone, MapPin, Calendar, CreditCard, IndianRupee } from 'lucide-react';
import PhoneLink from '../common/PhoneLink';
import EmailLink from '../common/EmailLink';
import type { Party } from '../../backend';
import { useGetVisitsByParty } from '../../hooks/useQueries';
import { format } from 'date-fns';

interface PartyTabsProps {
  party: Party;
}

export default function PartyTabs({ party }: PartyTabsProps) {
  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1_000_000);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  // Use the dedicated party visits hook which calls getVisitsByPartyAndDateRange
  const { data: partyVisitsRaw = [], isLoading: visitsLoading } = useGetVisitsByParty(party.id);

  // Sort visits newest-first
  const partyVisits = useMemo(() => {
    return [...partyVisitsRaw].sort((a, b) => Number(b.visitDate - a.visitDate));
  }, [partyVisitsRaw]);

  return (
    <Tabs defaultValue="info" className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="info">Info</TabsTrigger>
        <TabsTrigger value="history">
          History
          {partyVisits.length > 0 && (
            <Badge variant="secondary" className="ml-2 text-xs px-1.5 py-0">
              {partyVisits.length}
            </Badge>
          )}
        </TabsTrigger>
      </TabsList>

      <TabsContent value="info" className="mt-6">
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-6">
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium mb-1">Email</p>
                  <EmailLink email={party.email} />
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium mb-1">Phone</p>
                  <PhoneLink phone={party.phone} />
                </div>
              </div>

              {party.address && (
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium mb-1">Address</p>
                    <p className="text-sm text-muted-foreground break-words">{party.address}</p>
                  </div>
                </div>
              )}

              {party.pan && (
                <div className="flex items-start gap-3">
                  <CreditCard className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium mb-1">PAN</p>
                    <p className="text-sm text-muted-foreground">{party.pan}</p>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium mb-1">Created</p>
                  <p className="text-sm text-muted-foreground">
                    {formatDate(party.createdAt)}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="history" className="mt-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Visit History</CardTitle>
          </CardHeader>
          <CardContent>
            {visitsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-20 w-full rounded-lg" />
                ))}
              </div>
            ) : partyVisits.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Calendar className="h-12 w-12 mx-auto mb-3 opacity-40" />
                <p className="text-sm font-medium">No visits recorded</p>
                <p className="text-xs mt-1">Visits for this party will appear here.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {partyVisits.map((visit) => (
                  <div
                    key={visit.id.toString()}
                    className="rounded-lg border bg-muted/30 p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <Badge variant="outline" className="text-xs">
                        {visit.visitType}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(Number(visit.visitDate) / 1_000_000), 'MMM dd, yyyy • hh:mm a')}
                      </span>
                    </div>

                    {visit.paymentAmount > 0 && (
                      <p className="flex items-center gap-1 text-sm font-semibold text-success">
                        <IndianRupee className="h-3.5 w-3.5" />
                        {visit.paymentAmount.toFixed(2)} collected
                      </p>
                    )}

                    {visit.notes && (
                      <p className="text-xs text-muted-foreground">{visit.notes}</p>
                    )}

                    {visit.location && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {visit.location.latitude.toFixed(4)}, {visit.location.longitude.toFixed(4)}
                      </p>
                    )}

                    {visit.nextVisitDate && (
                      <p className="text-xs text-muted-foreground border-t pt-2">
                        Next visit:{' '}
                        <span className="font-medium text-foreground">
                          {format(new Date(Number(visit.nextVisitDate) / 1_000_000), 'MMM dd, yyyy')}
                        </span>
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
