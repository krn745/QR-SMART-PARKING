import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input, Label, Select } from '@/components/ui/input';
import { useSmartPark } from '@/hooks/useSmartPark';
import { calculateEstimatedFee, formatCurrency, getSlotCategory, getTodayISO } from '@/lib/utils';
import type { Booking, ParkingSlot, PaymentMethod, Vehicle } from '@/types';

interface BookingModalProps {
  slot: ParkingSlot | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userVehicles: Vehicle[];
  onConfirmed: (booking: Booking) => void;
}

export function BookingModal({
  slot,
  open,
  onOpenChange,
  userVehicles,
  onConfirmed,
}: BookingModalProps) {
  const { createBooking, pricing, toast } = useSmartPark();
  const [vehicleId, setVehicleId] = useState(userVehicles[0]?.id ?? '');
  const [bookingDate, setBookingDate] = useState(getTodayISO());
  const [arrivalTime, setArrivalTime] = useState('11:00');
  const [durationHours, setDurationHours] = useState(2);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [error, setError] = useState('');

  const slotCategory = slot ? getSlotCategory(slot) : 'Car';
  const matchingVehicles = userVehicles.filter((v) =>
    slotCategory === 'Bike' ? v.type === 'Bike' : v.type !== 'Bike'
  );

  useEffect(() => {
    if (open) {
      setVehicleId(matchingVehicles[0]?.id ?? '');
      setBookingDate(getTodayISO());
      setError('');
    }
  }, [open, slotCategory, userVehicles.length]);

  if (!slot) return null;

  const selectedVehicle = userVehicles.find((v) => v.id === vehicleId);
  const estimatedFee = selectedVehicle
    ? calculateEstimatedFee(selectedVehicle.type, durationHours, pricing)
    : pricing.carRatePerHour * durationHours;

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!vehicleId) {
      setError('Please select or register a vehicle before confirming.');
      return;
    }
    const res = createBooking({
      slotId: slot.id,
      vehicleId,
      bookingDate,
      arrivalTime,
      durationHours,
      paymentMethod,
    });
    if (!res.ok || !res.booking) {
      setError(res.error ?? 'Could not confirm booking.');
      return;
    }
    toast({
      title: `Slot ${slot.slotNumber} reserved`,
      description: `Booking ${res.booking.reference} confirmed with unique QR pass.`,
      variant: 'success',
    });
    onOpenChange(false);
    onConfirmed(res.booking);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Reserve Parking Slot {slot.slotNumber}</DialogTitle>
          <DialogDescription>
            Confirm your reservation details to generate your digital QR entry pass.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleConfirm} className="space-y-4">
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 text-[#2563EB] mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-[#142D4E]">{slot.location}</p>
                <p className="text-xs text-slate-500">{slot.floor} · Supports: {slot.supportedType}</p>
              </div>
            </div>
            <span className="rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-700">
              {slot.slotNumber}
            </span>
          </div>

          {matchingVehicles.length === 0 ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              <p className="font-medium">No {slotCategory.toLowerCase()} vehicle registered yet.</p>
              <p className="mt-1 text-xs text-amber-700">
                Add a {slotCategory === 'Bike' ? 'Bike' : 'Car or SUV'} first so we can link it to slot {slot.slotNumber}.
              </p>
              <Button asChild size="sm" variant="outline" className="mt-3">
                <Link to="/vehicles" onClick={() => onOpenChange(false)}>
                  <PlusCircle className="h-3.5 w-3.5" /> Add {slotCategory}
                </Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-1.5">
              <Label htmlFor="booking-vehicle">Select {slotCategory}</Label>
              <Select
                id="booking-vehicle"
                value={vehicleId}
                onChange={(e) => setVehicleId(e.target.value)}
              >
                {matchingVehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.registrationNumber} — {v.model} ({v.type})
                  </option>
                ))}
              </Select>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <Label htmlFor="booking-date" className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-slate-400" /> Booking Date
              </Label>
              <Input
                id="booking-date"
                type="date"
                value={bookingDate}
                min={getTodayISO()}
                onChange={(e) => setBookingDate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="booking-time" className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-slate-400" /> Expected Arrival
              </Label>
              <Input
                id="booking-time"
                type="time"
                value={arrivalTime}
                onChange={(e) => setArrivalTime(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <Label htmlFor="booking-duration">Duration (Hours)</Label>
              <Select
                id="booking-duration"
                value={String(durationHours)}
                onChange={(e) => setDurationHours(Number(e.target.value))}
              >
                {[1, 2, 3, 4, 6, 8, 12, 24].map((h) => (
                  <option key={h} value={h}>
                    {h} {h === 1 ? 'hour' : 'hours'}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="booking-method">Preferred Payment (Simulated)</Label>
              <Select
                id="booking-method"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
              >
                <option value="UPI">UPI</option>
                <option value="Card">Card</option>
                <option value="Cash">Cash at Exit</option>
              </Select>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50/70 p-4">
            <div>
              <p className="text-xs font-medium text-slate-600">Estimated Parking Fee</p>
              <p className="text-[11px] text-slate-500">
                Simulated estimate · Hold window: {pricing.reservationHoldMinutes} mins
              </p>
            </div>
            <p className="text-2xl font-bold text-[#142D4E]">{formatCurrency(estimatedFee)}</p>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </p>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="secondary" disabled={matchingVehicles.length === 0}>
              Confirm Booking
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
