import { useGetAllParties } from '../hooks/useQueries';
import { useNavigate } from '@tanstack/react-router';
import { Loader2, MapPin, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import PhoneLink from '../components/common/PhoneLink';
import EmailLink from '../components/common/EmailLink';
import { Badge } from '@/components/ui/badge';
import type { Party } from '../backend';

export default function MapView() {
  const { data: parties = [], isLoading } = useGetAllParties();
  const navigate = useNavigate();

  const partiesWithAddress = parties.filter(party => party.address && party.address.trim());

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[600px]">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading parties...</p>
        </div>
      </div>
    );
  }

  const openInGoogleMaps = (address: string) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
    window.open(url, '_blank');
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-4xl font-bold tracking-tight mb-2">Party Locations</h1>
        <p className="text-muted-foreground">
          View party addresses and open them in Google Maps ({partiesWithAddress.length} locations)
        </p>
      </div>

      {partiesWithAddress.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No locations to display</h3>
              <p className="text-muted-foreground">
                Add parties with valid addresses to see them here
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {partiesWithAddress.map((party) => (
            <Card key={party.id.toString()} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-lg">{party.name}</CardTitle>
                  <Badge variant={party.status === 'Active' ? 'default' : 'secondary'}>
                    {party.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2 text-sm">
                  <p className="text-muted-foreground">
                    <span className="font-medium">Contact:</span> {party.contactPerson}
                  </p>
                  <div>
                    <EmailLink email={party.email} />
                  </div>
                  <div>
                    <PhoneLink phone={party.phone} />
                  </div>
                  <div className="flex items-start gap-2 pt-2">
                    <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-muted-foreground">{party.address}</p>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate({ to: `/parties/${party.id.toString()}` })}
                    className="flex-1"
                  >
                    View Details
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => openInGoogleMaps(party.address)}
                    className="flex-1"
                  >
                    <ExternalLink className="h-3 w-3 mr-1" />
                    Open Map
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
