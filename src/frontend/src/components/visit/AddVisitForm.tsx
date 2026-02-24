import { useCallback, useMemo, memo } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from '@tanstack/react-router';
import { useGetAllParties, useCreateVisit } from '../../hooks/useQueries';
import { useGeolocation } from '../../hooks/useGeolocation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import { Loader2, MapPin, AlertCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import DatePicker from '../common/DatePicker';

interface FormData {
  partyId: string;
  paymentAmount: string;
  visitType: string;
  notes: string;
  nextVisitDate?: Date;
}

const allVisitTypes = [
  'Collection/Shop Visit',
  'Delivery',
  'Meeting',
  'Follow-up',
  'Other',
];

const zeroPaymentVisitTypes = [
  'By Phone',
  'In Shop',
];

function AddVisitForm() {
  const navigate = useNavigate();
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    mode: 'onBlur',
  });
  const { data: parties = [] } = useGetAllParties();
  const createMutation = useCreateVisit();
  const geolocation = useGeolocation();
  const [open, setOpen] = useState(false);

  const paymentAmount = watch('paymentAmount');
  const visitType = watch('visitType');
  const selectedPartyId = watch('partyId');
  const nextVisitDate = watch('nextVisitDate');

  const isZeroPayment = parseFloat(paymentAmount) === 0;
  
  // Memoize available visit types
  const availableVisitTypes = useMemo(() => {
    return isZeroPayment ? zeroPaymentVisitTypes : allVisitTypes;
  }, [isZeroPayment]);

  useEffect(() => {
    const amount = parseFloat(paymentAmount);
    
    if (amount === 0 && visitType && !zeroPaymentVisitTypes.includes(visitType)) {
      setValue('visitType', '');
    }
    
    if (amount > 0 && visitType && zeroPaymentVisitTypes.includes(visitType) && !allVisitTypes.includes(visitType)) {
      setValue('visitType', 'Collection/Shop Visit');
    }
  }, [paymentAmount, visitType, setValue]);

  const onSubmit = useCallback(async (data: FormData) => {
    const amount = parseFloat(data.paymentAmount) || 0;
    
    if (amount === 0 && !data.visitType) {
      toast.error('Visit type is required when payment amount is 0');
      return;
    }

    if (amount === 0 && data.nextVisitDate) {
      const selectedDate = new Date(data.nextVisitDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (selectedDate < today) {
        toast.error('Next visit date must be in the future');
        return;
      }
    }

    try {
      await createMutation.mutateAsync({
        partyId: BigInt(data.partyId),
        visitDate: BigInt(Date.now() * 1_000_000),
        paymentAmount: amount,
        visitType: data.visitType,
        location: geolocation.latitude && geolocation.longitude
          ? { latitude: geolocation.latitude, longitude: geolocation.longitude }
          : null,
        locationTimestamp: geolocation.timestamp ? BigInt(geolocation.timestamp * 1_000_000) : null,
        notes: data.notes,
        nextVisitDate: data.nextVisitDate ? BigInt(data.nextVisitDate.getTime() * 1_000_000) : null,
      });
      toast.success('Visit recorded successfully');
      navigate({ to: '/' });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to create visit');
    }
  }, [createMutation, geolocation, navigate]);

  const selectedParty = useMemo(() => {
    return parties.find(p => p.id.toString() === selectedPartyId);
  }, [parties, selectedPartyId]);

  // Memoize scheduled dates
  const scheduledDates = useMemo(() => {
    return parties
      .filter((p) => p.nextVisitDate)
      .map((p) => new Date(Number(p.nextVisitDate!) / 1_000_000));
  }, [parties]);

  const handlePartySelect = useCallback((partyId: string) => {
    setValue('partyId', partyId);
    setOpen(false);
  }, [setValue]);

  const handleVisitTypeChange = useCallback((value: string) => {
    setValue('visitType', value);
  }, [setValue]);

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Card>
        <CardContent className="pt-6 space-y-6">
          <div className="space-y-2">
            <Label htmlFor="partyId">Party *</Label>
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={open}
                  className="w-full justify-between min-h-[44px]"
                >
                  {selectedParty ? selectedParty.name : "Select party..."}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0" align="start">
                <Command>
                  <CommandInput placeholder="Search parties..." />
                  <CommandEmpty>No party found.</CommandEmpty>
                  <CommandGroup className="max-h-64 overflow-auto">
                    {parties.map((party) => (
                      <CommandItem
                        key={party.id.toString()}
                        value={party.name}
                        onSelect={() => handlePartySelect(party.id.toString())}
                        className="min-h-[44px]"
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4 flex-shrink-0",
                            selectedPartyId === party.id.toString() ? "opacity-100" : "opacity-0"
                          )}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{party.name}</p>
                          <p className="text-xs text-muted-foreground truncate">{party.contactPerson}</p>
                        </div>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </Command>
              </PopoverContent>
            </Popover>
            {errors.partyId && (
              <p className="text-sm text-destructive">{errors.partyId.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="paymentAmount">Payment Amount *</Label>
            <Input
              id="paymentAmount"
              type="number"
              step="0.01"
              {...register('paymentAmount', { required: 'Payment amount is required' })}
              placeholder="0.00"
              className="min-h-[44px]"
            />
            {errors.paymentAmount && (
              <p className="text-sm text-destructive">{errors.paymentAmount.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="visitType">Visit Type *</Label>
            <Select value={visitType} onValueChange={handleVisitTypeChange}>
              <SelectTrigger id="visitType" className="min-h-[44px]">
                <SelectValue placeholder="Select visit type" />
              </SelectTrigger>
              <SelectContent>
                {availableVisitTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {isZeroPayment && (
              <p className="text-xs text-muted-foreground flex items-start gap-1">
                <AlertCircle className="h-3 w-3 mt-0.5 flex-shrink-0" />
                Only "By Phone" and "In Shop" visit types are available for zero payment
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              {...register('notes')}
              placeholder="Add any additional notes about this visit..."
              rows={4}
              className="resize-none"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="nextVisitDate">Next Visit Date (Optional)</Label>
            <DatePicker
              value={nextVisitDate}
              onChange={(date) => setValue('nextVisitDate', date)}
              placeholder="Select next visit date"
              highlightedDates={scheduledDates}
            />
          </div>

          <div className="rounded-lg border p-4 space-y-2">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Location</span>
            </div>
            {geolocation.loading ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Getting your location...
              </div>
            ) : geolocation.error ? (
              <p className="text-sm text-destructive">{geolocation.error}</p>
            ) : geolocation.latitude && geolocation.longitude ? (
              <p className="text-sm text-muted-foreground">
                Location captured: {geolocation.latitude.toFixed(6)}, {geolocation.longitude.toFixed(6)}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">Location will be captured automatically</p>
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate({ to: '/' })}
              className="flex-1 min-h-[44px]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createMutation.isPending || !selectedPartyId}
              className="flex-1 min-h-[44px]"
            >
              {createMutation.isPending && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              Record Visit
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}

export default memo(AddVisitForm);
