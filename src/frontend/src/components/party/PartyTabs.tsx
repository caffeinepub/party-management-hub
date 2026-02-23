import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { useGetVisitsByParty } from '../../hooks/useQueries';
import { Mail, Phone, MapPin, Calendar, DollarSign, Loader2, CreditCard } from 'lucide-react';
import PhoneLink from '../common/PhoneLink';
import EmailLink from '../common/EmailLink';
import type { Party } from '../../backend';

interface PartyTabsProps {
  party: Party;
}

export default function PartyTabs({ party }: PartyTabsProps) {
  const { data: visits = [], isLoading: visitsLoading } = useGetVisitsByParty(party.id);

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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <Tabs defaultValue="info" className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="info">Info</TabsTrigger>
        <TabsTrigger value="history">History</TabsTrigger>
      </TabsList>

      <TabsContent value="info" className="mt-6">
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-6">
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium mb-1">Email</p>
                  <EmailLink email={party.email} />
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium mb-1">Phone</p>
                  <PhoneLink phone={party.phone} />
                </div>
              </div>

              {party.address && (
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm font-medium mb-1">Address</p>
                    <p className="text-sm text-muted-foreground">{party.address}</p>
                  </div>
                </div>
              )}

              {party.pan && (
                <div className="flex items-start gap-3">
                  <CreditCard className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm font-medium mb-1">PAN</p>
                    <p className="text-sm text-muted-foreground">{party.pan}</p>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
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
          <CardContent className="pt-6">
            {visitsLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : visits.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Calendar className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p className="text-sm">No visit history yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {visits
                  .sort((a, b) => Number(b.visitDate - a.visitDate))
                  .map((visit) => (
                    <div
                      key={visit.id.toString()}
                      className="border rounded-lg p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <p className="font-medium">{visit.visitType}</p>
                        <div className="flex items-center gap-1 text-sm font-medium">
                          <DollarSign className="h-3 w-3" />
                          {formatCurrency(visit.paymentAmount)}
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {formatDate(visit.visitDate)}
                      </p>
                      {visit.notes && (
                        <p className="text-sm text-muted-foreground mt-2">{visit.notes}</p>
                      )}
                      {visit.location && (
                        <p className="text-xs text-muted-foreground">
                          Location: {visit.location.latitude.toFixed(6)}, {visit.location.longitude.toFixed(6)}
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
