import { useState } from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetParty, useSoftDeleteParty } from '../hooks/useQueries';
import { Loader2 } from 'lucide-react';
import PartyHeader from '../components/party/PartyHeader';
import MoneyCard from '../components/party/MoneyCard';
import PartyTabs from '../components/party/PartyTabs';
import PartyFooter from '../components/party/PartyFooter';
import DeletePartyDialog from '../components/party/DeletePartyDialog';
import EditPartyDrawer from '../components/party/EditPartyDrawer';
import { toast } from 'sonner';

export default function PartyProfile() {
  const { partyId } = useParams({ from: '/parties/$partyId' });
  const navigate = useNavigate();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEditDrawerOpen, setIsEditDrawerOpen] = useState(false);

  const { data: party, isLoading } = useGetParty(BigInt(partyId));
  const softDeleteMutation = useSoftDeleteParty();

  const handleDelete = async () => {
    try {
      await softDeleteMutation.mutateAsync(BigInt(partyId));
      toast.success('Party deleted successfully');
      navigate({ to: '/' });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to delete party');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!party) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold mb-2">Party not found</h2>
        <p className="text-muted-foreground">The party you're looking for doesn't exist.</p>
      </div>
    );
  }

  return (
    <div className="pb-24">
      <PartyHeader
        name={party.name}
        contactPerson={party.contactPerson}
        status={party.status}
      />

      <div className="mt-6 md:mt-8 grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        <div className="lg:col-span-2 order-2 lg:order-1">
          <PartyTabs party={party} />
        </div>
        <div className="order-1 lg:order-2">
          <MoneyCard amount={party.dueAmount} />
        </div>
      </div>

      <PartyFooter
        dueAmount={party.dueAmount}
        onEdit={() => setIsEditDrawerOpen(true)}
        onDelete={() => setIsDeleteDialogOpen(true)}
      />

      <DeletePartyDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={handleDelete}
        isDeleting={softDeleteMutation.isPending}
      />

      <EditPartyDrawer
        open={isEditDrawerOpen}
        onOpenChange={setIsEditDrawerOpen}
        party={party}
      />
    </div>
  );
}
