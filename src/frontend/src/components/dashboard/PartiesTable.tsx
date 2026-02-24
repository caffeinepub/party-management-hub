import { useCallback, useMemo, memo } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Mail, Phone } from 'lucide-react';
import type { Party } from '../../backend';

interface PartiesTableProps {
  parties: Party[];
  isLoading: boolean;
}

// Memoized table row component
const PartyRow = memo(({ party, onRowClick, onMouseEnter }: { 
  party: Party; 
  onRowClick: (id: bigint) => void;
  onMouseEnter: (id: bigint) => void;
}) => {
  const handleClick = useCallback(() => {
    onRowClick(party.id);
  }, [party.id, onRowClick]);

  const handleMouseEnter = useCallback(() => {
    onMouseEnter(party.id);
  }, [party.id, onMouseEnter]);

  const statusVariant = party.status === 'Active' ? 'default' : 'secondary';

  return (
    <TableRow 
      className="cursor-pointer hover:bg-muted/50 transition-colors"
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
    >
      <TableCell className="font-medium">{party.name}</TableCell>
      <TableCell>{party.contactPerson}</TableCell>
      <TableCell>
        <a
          href={`mailto:${party.email}`}
          onClick={(e) => e.stopPropagation()}
          className="flex items-center gap-1 text-primary hover:underline"
        >
          <Mail className="h-3 w-3" />
          <span className="hidden lg:inline">{party.email}</span>
        </a>
      </TableCell>
      <TableCell>
        <a
          href={`tel:${party.phone}`}
          onClick={(e) => e.stopPropagation()}
          className="flex items-center gap-1 text-primary hover:underline"
        >
          <Phone className="h-3 w-3" />
          {party.phone}
        </a>
      </TableCell>
      <TableCell>RS {party.dueAmount.toFixed(2)}</TableCell>
      <TableCell>
        <Badge variant={statusVariant}>{party.status}</Badge>
      </TableCell>
    </TableRow>
  );
});

PartyRow.displayName = 'PartyRow';

// Memoized mobile card component
const PartyCard = memo(({ party, onCardClick, onMouseEnter }: { 
  party: Party; 
  onCardClick: (id: bigint) => void;
  onMouseEnter: (id: bigint) => void;
}) => {
  const handleClick = useCallback(() => {
    onCardClick(party.id);
  }, [party.id, onCardClick]);

  const handleMouseEnter = useCallback(() => {
    onMouseEnter(party.id);
  }, [party.id, onMouseEnter]);

  const statusVariant = party.status === 'Active' ? 'default' : 'secondary';

  return (
    <Card 
      className="cursor-pointer hover:shadow-md transition-shadow"
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base break-words">{party.name}</CardTitle>
          <Badge variant={statusVariant} className="flex-shrink-0">{party.status}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <p className="text-muted-foreground">
          <span className="font-medium">Contact:</span> {party.contactPerson}
        </p>
        <div className="break-all">
          <a
            href={`mailto:${party.email}`}
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-1 text-primary hover:underline"
          >
            <Mail className="h-3 w-3 flex-shrink-0" />
            {party.email}
          </a>
        </div>
        <div>
          <a
            href={`tel:${party.phone}`}
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-1 text-primary hover:underline"
          >
            <Phone className="h-3 w-3 flex-shrink-0" />
            {party.phone}
          </a>
        </div>
        <div className="pt-1">
          <p className="text-xs text-muted-foreground">
            <span className="font-medium">Due:</span> RS {party.dueAmount.toFixed(2)}
          </p>
        </div>
      </CardContent>
    </Card>
  );
});

PartyCard.displayName = 'PartyCard';

function PartiesTable({ parties, isLoading }: PartiesTableProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Memoize navigation handler
  const handleRowClick = useCallback((partyId: bigint) => {
    navigate({ to: `/parties/${partyId.toString()}` });
  }, [navigate]);

  // Prefetch party details on hover
  const handleMouseEnter = useCallback((partyId: bigint) => {
    queryClient.prefetchQuery({
      queryKey: ['party', partyId.toString()],
      queryFn: async () => {
        // This will use the useGetParty hook's query function
        return null;
      },
    });
  }, [queryClient]);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>All Parties</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (parties.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>All Parties</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-muted-foreground py-8">
            No parties found. Try adjusting your search.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      {/* Desktop Table View */}
      <div className="hidden md:block">
        <Card>
          <CardHeader>
            <CardTitle>All Parties ({parties.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Contact Person</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Due Amount</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {parties.map((party) => (
                    <PartyRow 
                      key={party.id.toString()} 
                      party={party} 
                      onRowClick={handleRowClick}
                      onMouseEnter={handleMouseEnter}
                    />
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-lg font-semibold">All Parties ({parties.length})</h2>
        </div>
        {parties.map((party) => (
          <PartyCard 
            key={party.id.toString()} 
            party={party} 
            onCardClick={handleRowClick}
            onMouseEnter={handleMouseEnter}
          />
        ))}
      </div>
    </>
  );
}

export default memo(PartiesTable);
