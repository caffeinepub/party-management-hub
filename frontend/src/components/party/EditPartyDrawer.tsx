import { useForm } from 'react-hook-form';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { PartyStatus, type Party } from '../../backend';
import { useEffect } from 'react';
import { useUpdateParty } from '../../hooks/useQueries';
import { Loader2 } from 'lucide-react';

interface EditPartyDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  party: Party;
  onSuccess?: () => void;
}

interface FormData {
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  dueAmount: string;
  status: PartyStatus;
  pan: string;
}

export default function EditPartyDrawer({ open, onOpenChange, party, onSuccess }: EditPartyDrawerProps) {
  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<FormData>();
  const status = watch('status');
  const updateParty = useUpdateParty();

  useEffect(() => {
    if (party) {
      reset({
        name: party.name,
        contactPerson: party.contactPerson,
        email: party.email,
        phone: party.phone,
        address: party.address,
        dueAmount: party.dueAmount.toString(),
        status: party.status,
        pan: party.pan || '',
      });
    }
  }, [party, reset]);

  const onSubmit = async (data: FormData) => {
    // Ensure the party ID is always a valid bigint to prevent duplicate creation
    const partyId = BigInt(party.id);

    if (!partyId || partyId <= 0n) {
      toast.error('Invalid party ID. Cannot update party.');
      return;
    }

    try {
      await updateParty.mutateAsync({
        id: partyId,
        name: data.name,
        contactPerson: data.contactPerson,
        email: data.email,
        phone: data.phone,
        address: data.address,
        dueAmount: parseFloat(data.dueAmount) || 0,
        status: data.status,
        pan: data.pan.trim() || undefined,
      });

      toast.success('Party updated successfully');
      onOpenChange(false);

      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error('Failed to update party:', error);
      toast.error('Failed to update party. Please try again.');
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="overflow-y-auto w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Edit Party</SheetTitle>
          <SheetDescription>
            Update party information and financial details
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 mt-6">
          <div className="space-y-2">
            <Label htmlFor="name">Party Name *</Label>
            <Input
              id="name"
              {...register('name', { required: 'Name is required' })}
              placeholder="ABC Corporation"
              className="min-h-[44px]"
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="contactPerson">Contact Person *</Label>
            <Input
              id="contactPerson"
              {...register('contactPerson', { required: 'Contact person is required' })}
              placeholder="John Doe"
              className="min-h-[44px]"
            />
            {errors.contactPerson && (
              <p className="text-sm text-destructive">{errors.contactPerson.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              type="email"
              {...register('email', {
                required: 'Email is required',
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Invalid email address',
                },
              })}
              placeholder="john@example.com"
              className="min-h-[44px]"
            />
            {errors.email && (
              <p className="text-sm text-destructive">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone *</Label>
            <Input
              id="phone"
              type="tel"
              {...register('phone', { required: 'Phone is required' })}
              placeholder="+91 98765 43210"
              className="min-h-[44px]"
            />
            {errors.phone && (
              <p className="text-sm text-destructive">{errors.phone.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Input
              id="address"
              {...register('address')}
              placeholder="123 Main St, City, State 12345"
              className="min-h-[44px]"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="pan">PAN</Label>
            <Input
              id="pan"
              {...register('pan')}
              placeholder="ABCDE1234F"
              className="min-h-[44px]"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="dueAmount">Due Amount</Label>
            <Input
              id="dueAmount"
              type="number"
              step="0.01"
              {...register('dueAmount')}
              placeholder="0.00"
              className="min-h-[44px]"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select
              value={status}
              onValueChange={(value) => setValue('status', value as PartyStatus)}
            >
              <SelectTrigger id="status" className="min-h-[44px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={PartyStatus.Active}>Active</SelectItem>
                <SelectItem value={PartyStatus.Inactive}>Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1 min-h-[44px]"
              disabled={updateParty.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 min-h-[44px]"
              disabled={updateParty.isPending}
            >
              {updateParty.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
