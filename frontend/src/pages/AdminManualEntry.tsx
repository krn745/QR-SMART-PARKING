import { useMemo, useState } from 'react';
import {
  Bike,
  Car,
  CheckCircle2,
  ClipboardPlus,
  Layers,
  Trash2,
} from 'lucide-react';
import { BookingConfirmationModal } from '@/components/booking/BookingConfirmationModal';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { PageHeader } from '@/components/common/PageHeader';
import { BookingStatusBadge } from '@/components/common/StatusBadge';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, Select } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useSmartPark } from '@/hooks/useSmartPark';
import {
  calculateEstimatedFee,
  formatCurrency,
  formatDate,
  getSlotCategory,
  getTodayISO,
} from '@/lib/utils';
import type {
  Booking,
  BookingStatus,
  PaymentMethod,
  SlotStatus,
  SlotZone,
  VehicleType,
} from '@/types';

export function AdminManualEntry() {
  const {
    slots,
    bookings,
    pricing,
    carSlotStats,
    bikeSlotStats,
    addBulkSlots,
    clearAllSlots,
    addManualBooking,
    toast,
  } = useSmartPark();

  // --- Manual Walk-In Entry Form State ---
  const [driverName, setDriverName] = useState('');
  const [driverPhone, setDriverPhone] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [vehicleType, setVehicleType] = useState<VehicleType>('Car');
  const [slotId, setSlotId] = useState('');
  const [bookingDate, setBookingDate] = useState(getTodayISO());
  const [arrivalTime, setArrivalTime] = useState(() => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  });
  const [durationHours, setDurationHours] = useState(2);
  const [entryStatus, setEntryStatus] = useState<Extract<BookingStatus, 'reserved' | 'active' | 'completed'>>('active');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [markPaid, setMarkPaid] = useState(true);
  const [entryError, setEntryError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  // --- Bulk Slot Setup Form State ---
  const [bulkCategory, setBulkCategory] = useState<'Car' | 'Bike'>('Car');
  const [bulkZone, setBulkZone] = useState<SlotZone>('A');
  const [bulkPrefix, setBulkPrefix] = useState('A');
  const [bulkStart, setBulkStart] = useState('11');
  const [bulkCount, setBulkCount] = useState('5');
  const [bulkLocation, setBulkLocation] = useState('Zone A — Car Parking (Ground Level)');
  const [bulkFloor, setBulkFloor] = useState('Level G');
  const [bulkStatus, setBulkStatus] = useState<SlotStatus>('available');
  const [bulkError, setBulkError] = useState('');
  const [clearDialogOpen, setClearDialogOpen] = useState(false);

  const selectedCategory: 'Car' | 'Bike' = vehicleType === 'Bike' ? 'Bike' : 'Car';

  const availableMatchingSlots = useMemo(
    () =>
      slots
        .filter((s) => s.status === 'available' && getSlotCategory(s) === selectedCategory)
        .sort((a, b) => a.slotNumber.localeCompare(b.slotNumber)),
    [slots, selectedCategory]
  );

  const effectiveSlotId = availableMatchingSlots.some((s) => s.id === slotId)
    ? slotId
    : availableMatchingSlots[0]?.id ?? '';

  const estimatedFee = calculateEstimatedFee(vehicleType, durationHours, pricing);

  const handleManualEntrySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setEntryError('');
    if (!effectiveSlotId) {
      setEntryError(`No available ${selectedCategory.toLowerCase()} slots right now. Add slots in the Slot Setup tab.`);
      return;
    }
    const res = addManualBooking({
      driverName,
      driverPhone,
      vehicleNumber,
      vehicleType,
      slotId: effectiveSlotId,
      bookingDate,
      arrivalTime,
      durationHours,
      entryStatus,
      paymentMethod,
      markPaid,
    });
    if (!res.ok || !res.booking) {
      setEntryError(res.error ?? 'Could not save manual parking entry.');
      return;
    }
    toast({
      title: `Manual ${vehicleType} entry saved`,
      description: `${res.booking.vehicleNumber} assigned to Slot ${res.booking.slotNumber} (${res.booking.reference}).`,
      variant: 'success',
    });
    setDriverName('');
    setDriverPhone('');
    setVehicleNumber('');
    setSlotId('');
    setConfirmedBooking(res.booking);
  };

  const handleCategoryPreset = (cat: 'Car' | 'Bike') => {
    setBulkCategory(cat);
    if (cat === 'Bike') {
      setBulkZone('C');
      setBulkPrefix('C');
      setBulkLocation('Zone C — Bike Parking (Express Bay)');
    } else {
      setBulkZone('A');
      setBulkPrefix('A');
      setBulkLocation('Zone A — Car Parking (Ground Level)');
    }
  };

  const handleBulkSlotsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setBulkError('');
    const res = addBulkSlots({
      zone: bulkZone,
      prefix: bulkPrefix,
      startNumber: Number(bulkStart) || 1,
      count: Number(bulkCount) || 1,
      location: bulkLocation,
      floor: bulkFloor,
      supportedType: bulkCategory,
      status: bulkStatus,
    });
    if (!res.ok) {
      setBulkError(res.error ?? 'Failed to add parking slots.');
      return;
    }
    toast({
      title: `Added ${res.added} ${bulkCategory.toLowerCase()} slot${res.added === 1 ? '' : 's'}`,
      description:
        res.skipped > 0
          ? `${res.skipped} duplicate slot number(s) were skipped.`
          : 'Now visible separately on the Book Parking page.',
      variant: 'success',
    });
  };

  const carBookings = bookings.filter((b) => b.vehicleType !== 'Bike');
  const bikeBookings = bookings.filter((b) => b.vehicleType === 'Bike');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manual Parking Data Entry"
        description="Manually enter walk-in parking records and configure Car & Bike slots separately. Changes sync live to Book Parking."
        actions={
          <Button variant="outline" onClick={() => setClearDialogOpen(true)}>
            <Trash2 className="h-4 w-4 text-red-600" /> Clear All Slots
          </Button>
        }
      />

      {/* Separated Car vs Bike Live Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Car Parking Slots"
          value={carSlotStats.total}
          subtitle={`${carSlotStats.available} available · ${carSlotStats.occupied} occupied`}
          icon={Car}
          tone="blue"
        />
        <MetricCard
          title="Available Car Bays"
          value={carSlotStats.available}
          subtitle={`${carSlotStats.reserved} reserved · ${carSlotStats.maintenance} maintenance`}
          icon={CheckCircle2}
          tone="green"
        />
        <MetricCard
          title="Bike Parking Slots"
          value={bikeSlotStats.total}
          subtitle={`${bikeSlotStats.available} available · ${bikeSlotStats.occupied} occupied`}
          icon={Bike}
          tone="navy"
        />
        <MetricCard
          title="Available Bike Bays"
          value={bikeSlotStats.available}
          subtitle={`${bikeSlotStats.reserved} reserved · ${bikeSlotStats.maintenance} maintenance`}
          icon={CheckCircle2}
          tone="green"
        />
      </div>

      <Tabs defaultValue="entry">
        <TabsList>
          <TabsTrigger value="entry" className="gap-1.5">
            <ClipboardPlus className="h-4 w-4" /> Manual Parking Entry
          </TabsTrigger>
          <TabsTrigger value="slots" className="gap-1.5">
            <Layers className="h-4 w-4" /> Bulk Car / Bike Slot Setup
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Manual Vehicle Parking Entry */}
        <TabsContent value="entry">
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Record Manual Parking Details</CardTitle>
                <CardDescription>
                  Enter driver, vehicle, and slot details directly. A QR pass and payment entry are generated automatically.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleManualEntrySubmit} className="space-y-4">
                  {/* Vehicle Category Toggle */}
                  <div className="space-y-1.5">
                    <Label>Vehicle Category</Label>
                    <div className="grid grid-cols-3 gap-2.5">
                      {(['Car', 'SUV', 'Bike'] as VehicleType[]).map((t) => {
                        const active = vehicleType === t;
                        return (
                          <button
                            key={t}
                            type="button"
                            onClick={() => {
                              setVehicleType(t);
                              setSlotId('');
                            }}
                            className={`flex items-center justify-center gap-2 rounded-xl border-2 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                              active
                                ? 'border-[#2563EB] bg-blue-50 text-[#142D4E]'
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {t === 'Bike' ? <Bike className="h-4 w-4" /> : <Car className="h-4 w-4" />}
                            {t}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="man-name">Driver / Owner Name</Label>
                      <Input
                        id="man-name"
                        placeholder="e.g. Suresh Kumar"
                        value={driverName}
                        onChange={(e) => setDriverName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="man-phone">Phone Number</Label>
                      <Input
                        id="man-phone"
                        type="tel"
                        placeholder="9876543210"
                        value={driverPhone}
                        onChange={(e) => setDriverPhone(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="man-veh">Vehicle Registration Number</Label>
                      <Input
                        id="man-veh"
                        placeholder={vehicleType === 'Bike' ? 'TS09BK1234' : 'TS09AB1234'}
                        value={vehicleNumber}
                        onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="man-slot">
                        Select Available {selectedCategory} Slot ({availableMatchingSlots.length} open)
                      </Label>
                      <Select
                        id="man-slot"
                        value={effectiveSlotId}
                        onChange={(e) => setSlotId(e.target.value)}
                        disabled={availableMatchingSlots.length === 0}
                      >
                        {availableMatchingSlots.length === 0 ? (
                          <option value="">No available {selectedCategory} slots</option>
                        ) : (
                          availableMatchingSlots.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.slotNumber} — {s.location}
                            </option>
                          ))
                        )}
                      </Select>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="man-date">Date</Label>
                      <Input
                        id="man-date"
                        type="date"
                        value={bookingDate}
                        onChange={(e) => setBookingDate(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="man-time">Arrival Time</Label>
                      <Input
                        id="man-time"
                        type="time"
                        value={arrivalTime}
                        onChange={(e) => setArrivalTime(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="man-dur">Duration (Hours)</Label>
                      <Select
                        id="man-dur"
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
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="man-status">Parking Status</Label>
                      <Select
                        id="man-status"
                        value={entryStatus}
                        onChange={(e) =>
                          setEntryStatus(e.target.value as 'reserved' | 'active' | 'completed')
                        }
                      >
                        <option value="active">Parked Now (Marks Slot Occupied)</option>
                        <option value="reserved">Reserved (Marks Slot Reserved)</option>
                        <option value="completed">Completed Entry (Keeps Slot Available)</option>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="man-method">Payment Method</Label>
                      <Select
                        id="man-method"
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                      >
                        <option value="Cash">Cash</option>
                        <option value="UPI">UPI</option>
                        <option value="Card">Card</option>
                      </Select>
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={markPaid}
                      onChange={(e) => setMarkPaid(e.target.checked)}
                      className="rounded border-slate-300 text-[#2563EB]"
                    />
                    Mark simulated payment as Paid immediately
                  </label>

                  {entryError && (
                    <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                      {entryError}
                    </p>
                  )}

                  <div className="flex flex-col gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs font-medium text-slate-600">Calculated Parking Fee</p>
                      <p className="text-2xl font-bold text-[#142D4E]">{formatCurrency(estimatedFee)}</p>
                    </div>
                    <Button type="submit" variant="secondary" size="lg">
                      <ClipboardPlus className="h-4 w-4" /> Save Manual Entry
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            {/* Right panel: Quick Car vs Bike Snapshot */}
            <Card>
              <CardHeader>
                <CardTitle>Cars vs Bikes Records</CardTitle>
                <CardDescription>Live separated count of all bookings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-sm font-bold text-[#142D4E]">
                      <Car className="h-4 w-4 text-[#2563EB]" /> Cars & SUVs
                    </span>
                    <span className="text-lg font-extrabold text-[#2563EB]">{carBookings.length}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {carBookings.filter((b) => b.status === 'active').length} parked ·{' '}
                    {carBookings.filter((b) => b.status === 'reserved').length} reserved
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-sm font-bold text-[#142D4E]">
                      <Bike className="h-4 w-4 text-[#142D4E]" /> Bikes
                    </span>
                    <span className="text-lg font-extrabold text-[#142D4E]">{bikeBookings.length}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {bikeBookings.filter((b) => b.status === 'active').length} parked ·{' '}
                    {bikeBookings.filter((b) => b.status === 'reserved').length} reserved
                  </p>
                </div>

                <div className="border-t border-slate-100 pt-3">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                    Latest Saved Entries
                  </p>
                  <div className="space-y-2">
                    {bookings.slice(0, 5).map((b) => (
                      <div key={b.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs">
                        <div>
                          <p className="font-mono font-semibold text-[#142D4E]">
                            {b.slotNumber} · {b.vehicleNumber}
                          </p>
                          <p className="text-slate-500">{b.vehicleType} · {formatDate(b.bookingDate)}</p>
                        </div>
                        <BookingStatusBadge status={b.status} />
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Tab 2: Bulk Slot Setup (Cars vs Bikes) */}
        <TabsContent value="slots">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle>Create Manual Car or Bike Parking Slots</CardTitle>
              <CardDescription>
                Quickly generate numbered slots for either Cars or Bikes. They immediately appear in their own tab on Book Parking.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleBulkSlotsSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Slot Category</Label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleCategoryPreset('Car')}
                      className={`flex items-center justify-center gap-2 rounded-xl border-2 py-3 text-sm font-semibold cursor-pointer ${
                        bulkCategory === 'Car'
                          ? 'border-[#2563EB] bg-blue-50 text-[#142D4E]'
                          : 'border-slate-200 bg-white text-slate-600'
                      }`}
                    >
                      <Car className="h-4 w-4" /> Car Slots
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCategoryPreset('Bike')}
                      className={`flex items-center justify-center gap-2 rounded-xl border-2 py-3 text-sm font-semibold cursor-pointer ${
                        bulkCategory === 'Bike'
                          ? 'border-[#2563EB] bg-blue-50 text-[#142D4E]'
                          : 'border-slate-200 bg-white text-slate-600'
                      }`}
                    >
                      <Bike className="h-4 w-4" /> Bike Slots
                    </button>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="blk-zone">Zone</Label>
                    <Select
                      id="blk-zone"
                      value={bulkZone}
                      onChange={(e) => setBulkZone(e.target.value as SlotZone)}
                    >
                      <option value="A">Zone A</option>
                      <option value="B">Zone B</option>
                      <option value="C">Zone C</option>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="blk-prefix">Prefix</Label>
                    <Input
                      id="blk-prefix"
                      placeholder="A or BK"
                      value={bulkPrefix}
                      onChange={(e) => setBulkPrefix(e.target.value.toUpperCase())}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="blk-start">Start No.</Label>
                    <Input
                      id="blk-start"
                      type="number"
                      min={1}
                      value={bulkStart}
                      onChange={(e) => setBulkStart(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="blk-count">How Many</Label>
                    <Input
                      id="blk-count"
                      type="number"
                      min={1}
                      max={50}
                      value={bulkCount}
                      onChange={(e) => setBulkCount(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="blk-loc">Location Label</Label>
                    <Input
                      id="blk-loc"
                      value={bulkLocation}
                      onChange={(e) => setBulkLocation(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="blk-floor">Floor</Label>
                    <Input
                      id="blk-floor"
                      value={bulkFloor}
                      onChange={(e) => setBulkFloor(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1.5 max-w-xs">
                  <Label htmlFor="blk-status">Initial Status</Label>
                  <Select
                    id="blk-status"
                    value={bulkStatus}
                    onChange={(e) => setBulkStatus(e.target.value as SlotStatus)}
                  >
                    <option value="available">Available</option>
                    <option value="reserved">Reserved</option>
                    <option value="occupied">Occupied</option>
                    <option value="maintenance">Maintenance</option>
                  </Select>
                </div>

                {bulkError && (
                  <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                    {bulkError}
                  </p>
                )}

                <Button type="submit" variant="secondary">
                  <Layers className="h-4 w-4" /> Generate {bulkCategory} Slots
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Separated Recent Car & Bike Tables */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <CardHeader className="flex flex-row items-center gap-2 border-b border-slate-100">
            <Car className="h-4 w-4 text-[#2563EB]" />
            <div>
              <CardTitle>Car & SUV Parking Records</CardTitle>
              <CardDescription>{carBookings.length} total records</CardDescription>
            </div>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Slot</th>
                  <th className="px-4 py-3 font-semibold">Vehicle</th>
                  <th className="px-4 py-3 font-semibold">Driver</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {carBookings.slice(0, 6).map((b) => (
                  <tr key={b.id}>
                    <td className="px-4 py-3 font-bold text-[#142D4E]">{b.slotNumber}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{b.vehicleNumber}</td>
                    <td className="px-4 py-3 text-xs text-slate-700">{b.userName}</td>
                    <td className="px-4 py-3"><BookingStatusBadge status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="flex flex-row items-center gap-2 border-b border-slate-100">
            <Bike className="h-4 w-4 text-[#142D4E]" />
            <div>
              <CardTitle>Bike Parking Records</CardTitle>
              <CardDescription>{bikeBookings.length} total records</CardDescription>
            </div>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Slot</th>
                  <th className="px-4 py-3 font-semibold">Vehicle</th>
                  <th className="px-4 py-3 font-semibold">Driver</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bikeBookings.slice(0, 6).map((b) => (
                  <tr key={b.id}>
                    <td className="px-4 py-3 font-bold text-[#142D4E]">{b.slotNumber}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{b.vehicleNumber}</td>
                    <td className="px-4 py-3 text-xs text-slate-700">{b.userName}</td>
                    <td className="px-4 py-3"><BookingStatusBadge status={b.status} /></td>
                  </tr>
                ))}
                {bikeBookings.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-xs text-slate-400">
                      No bike parking records yet. Add one above!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <BookingConfirmationModal
        booking={confirmedBooking}
        open={Boolean(confirmedBooking)}
        onOpenChange={(open) => !open && setConfirmedBooking(null)}
      />

      <ConfirmDialog
        open={clearDialogOpen}
        onOpenChange={setClearDialogOpen}
        title="Clear All Parking Slots?"
        description="This removes every existing parking slot so you can enter 100% fresh manual Car and Bike slots from scratch."
        confirmLabel="Clear All Slots"
        variant="destructive"
        onConfirm={() => {
          clearAllSlots();
          toast({
            title: 'Slots cleared',
            description: 'Use Bulk Car / Bike Slot Setup to enter your manual parking slots.',
          });
        }}
      />
    </div>
  );
}
