import { useCallback, memo } from 'react';
import { useForm } from 'react-hook-form';
import { useCreateParty } from '../../hooks/useQueries';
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
import { Loader2 } from 'lucide-react';
import { PartyStatus } from '../../backend';

interface AddPartyDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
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

function AddPartyDrawer({ open, onOpenChange }: AddPartyDrawerProps) {
  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<FormData>({
    defaultValues: {
      status: PartyStatus.Active,
      dueAmount: '0',
      pan: '',
    },
    mode: 'onBlur',
  });
  const createMutation = useCreateParty();
  const status = watch('status');

  const onSubmit = useCallback(async (data: FormData) => {
    try {
      await createMutation.mutateAsync({
        name: data.name,
        contactPerson: data.contactPerson,
        email: data.email,
        phone: data.phone,
        address: data.address,
        dueAmount: parseFloat(data.dueAmount) || 0,
        status: data.status,
        pan: data.pan.trim() || undefined,
      });
      toast.success('Party created successfully');
      reset();
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to create party');
    }
  }, [createMutation, reset, onOpenChange]);

  const handleStatusChange = useCallback((value: string) => {
    setValue('status', value as PartyStatus);
  }, [setValue]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="overflow-y-auto w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Add New Party</SheetTitle>
          <SheetDescription>
            Create a new party record with contact and financial details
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
              onValueChange={handleStatusChange}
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
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createMutation.isPending} className="flex-1 min-h-[44px]">
              {createMutation.isPending && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              Create Party
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}

export default memo(AddPartyDrawer);
