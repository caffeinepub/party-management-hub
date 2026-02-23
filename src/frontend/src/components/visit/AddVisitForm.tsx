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
import { Loader2, MapPin, AlertCircle, CalendarIcon } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';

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

export default function AddVisitForm() {
  const navigate = useNavigate();
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>();
  const { data: parties = [] } = useGetAllParties();
  const createMutation = useCreateVisit();
  const geolocation = useGeolocation();
  const [open, setOpen] = useState(false);
  const [datePickerOpen, setDatePickerOpen] = useState(false);

  const paymentAmount = watch('paymentAmount');
  const visitType = watch('visitType');
  const selectedPartyId = watch('partyId');
  const nextVisitDate = watch('nextVisitDate');

  const isZeroPayment = parseFloat(paymentAmount) === 0;
  const availableVisitTypes = isZeroPayment ? zeroPaymentVisitTypes : allVisitTypes;

  useEffect(() => {
    const amount = parseFloat(paymentAmount);
    
    // If payment amount changes to 0, reset visit type if it's not in the allowed list
    if (amount === 0 && visitType && !zeroPaymentVisitTypes.includes(visitType)) {
      setValue('visitType', '');
    }
    
    // If payment amount changes from 0 to non-zero, reset visit type if it was a zero-payment type
    if (amount > 0 && visitType && zeroPaymentVisitTypes.includes(visitType) && !allVisitTypes.includes(visitType)) {
      setValue('visitType', 'Collection/Shop Visit');
    }
  }, [paymentAmount, visitType, setValue]);

  const onSubmit = async (data: FormData) => {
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
  };

  const selectedParty = parties.find(p => p.id.toString() === selectedPartyId);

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
                  className="w-full justify-between"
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
                        onSelect={() => {
                          setValue('partyId', party.id.toString());
                          setOpen(false);
                        }}
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            selectedPartyId === party.id.toString() ? "opacity-100" : "opacity-0"
                          )}
                        />
                        <div>
                          <p className="font-medium">{party.name}</p>
                          <p className="text-xs text-muted-foreground">{party.contactPerson}</p>
                        </div>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </Command>
              </PopoverContent>
            </Popover>
            <input type="hidden" {...register('partyId', { required: 'Party is required' })} />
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
              inputMode="decimal"
              {...register('paymentAmount', { required: 'Payment amount is required' })}
              placeholder="0.00"
            />
            {errors.paymentAmount && (
              <p className="text-sm text-destructive">{errors.paymentAmount.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="visitType">
              Visit Type {isZeroPayment && <span className="text-destructive">*</span>}
            </Label>
            <Select
              value={visitType}
              onValueChange={(value) => setValue('visitType', value)}
            >
              <SelectTrigger id="visitType">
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
          </div>

          {isZeroPayment && (
            <div className="space-y-2">
              <Label htmlFor="nextVisitDate">Next Visit Date</Label>
              <Popover open={datePickerOpen} onOpenChange={setDatePickerOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !nextVisitDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {nextVisitDate ? format(nextVisitDate, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={nextVisitDate}
                    onSelect={(date) => {
                      setValue('nextVisitDate', date);
                      setDatePickerOpen(false);
                    }}
                    disabled={(date) => {
                      const today = new Date();
                      today.setHours(0, 0, 0, 0);
                      return date < today;
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              {...register('notes')}
              placeholder="Additional notes about this visit..."
              rows={4}
            />
          </div>

          <div className="rounded-lg border p-4 bg-muted/50">
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium mb-1">Location</p>
                {geolocation.loading ? (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Getting location...
                  </div>
                ) : geolocation.permissionDenied ? (
                  <div className="flex items-center gap-2 text-sm text-destructive">
                    <AlertCircle className="h-4 w-4" />
                    Location permission denied - No GPS
                  </div>
                ) : geolocation.error ? (
                  <p className="text-sm text-destructive">{geolocation.error}</p>
                ) : geolocation.latitude && geolocation.longitude ? (
                  <div className="text-sm text-muted-foreground">
                    <p>Lat: {geolocation.latitude.toFixed(6)}</p>
                    <p>Lng: {geolocation.longitude.toFixed(6)}</p>
                    <p className="text-xs mt-1">
                      Captured at {new Date(geolocation.timestamp!).toLocaleTimeString()}
                    </p>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="fixed bottom-0 left-0 right-0 border-t bg-card shadow-lg z-10">
        <div className="container mx-auto px-4 py-4 max-w-2xl">
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate({ to: '/' })}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createMutation.isPending}
              className="flex-1"
            >
              {createMutation.isPending && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              Add Visit
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
