import { useNavigate } from '@tanstack/react-router';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import PhoneLink from '../common/PhoneLink';
import EmailLink from '../common/EmailLink';
import type { Party, PartyStatus } from '../../backend';

interface PartiesTableProps {
  parties: Party[];
  isLoading: boolean;
}

export default function PartiesTable({ parties, isLoading }: PartiesTableProps) {
  const navigate = useNavigate();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const getStatusVariant = (status: PartyStatus): 'default' | 'secondary' => {
    return status === 'Active' ? 'default' : 'secondary';
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Parties</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Parties ({parties.length})</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead className="text-right">Due Amount</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {parties.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No parties found. Add your first party to get started.
                  </TableCell>
                </TableRow>
              ) : (
                parties.map((party) => (
                  <TableRow
                    key={party.id.toString()}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => navigate({ to: `/parties/${party.id.toString()}` })}
                  >
                    <TableCell className="font-medium">{party.name}</TableCell>
                    <TableCell>{party.contactPerson}</TableCell>
                    <TableCell>
                      <EmailLink email={party.email} />
                    </TableCell>
                    <TableCell>
                      <PhoneLink phone={party.phone} />
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(party.dueAmount)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(party.status)}>
                        {party.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
