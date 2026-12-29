import { useMemo, useState } from 'react';
import {
  Bike,
  CalendarCheck,
  Car,
  CheckCircle2,
  ParkingSquare,
  ShieldAlert,
} from 'lucide-react';
import { BookingConfirmationModal } from '@/components/booking/BookingConfirmationModal';
import { BookingModal } from '@/components/booking/BookingModal';
import { EmptyState } from '@/components/common/EmptyState';
import { PageHeader } from '@/components/common/PageHeader';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { ParkingSlotCard } from '@/components/parking/ParkingSlotCard';
import { Card } from '@/components/ui/card';
import { useSmartPark } from '@/hooks/useSmartPark';
import { getSlotCategory } from '@/lib/utils';
import type { Booking, ParkingSlot, SlotStatus, SlotZone } from '@/types';

type VehicleCategoryTab = 'Car' | 'Bike';
type FilterStatus = 'all' | SlotStatus;

export function ParkingAvailability() {
  const {
    slots,
    carSlotStats,
    bikeSlotStats,
    vehicles,
    currentUser,
    toast,
  } = useSmartPark();

  const [categoryTab, setCategoryTab] = useState<VehicleCategoryTab>('Car');
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [selectedSlot, setSelectedSlot] = useState<ParkingSlot | null>(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const myVehicles = useMemo(
    () => vehicles.filter((v) => v.userId === currentUser?.id),
    [vehicles, currentUser]
  );

  const categorySlots = useMemo(
    () => slots.filter((s) => getSlotCategory(s) === categoryTab),
    [slots, categoryTab]
  );

  const activeStats = categoryTab === 'Car' ? carSlotStats : bikeSlotStats;

  const filteredSlots = useMemo(
    () =>
      filter === 'all'
        ? categorySlots
        : categorySlots.filter((s) => s.status === filter),
    [categorySlots, filter]
  );

  const zones: SlotZone[] = ['A', 'B', 'C'];

  const handleSelectSlot = (slot: ParkingSlot) => {
    if (slot.status !== 'available') {
      toast({
        title: `Slot ${slot.slotNumber} unavailable`,
        description: `This bay is currently marked as ${slot.status} and cannot be booked.`,
        variant: 'warning',
      });
      return;
    }
    setSelectedSlot(slot);
    setBookingModalOpen(true);
  };

  const filters: Array<{ key: FilterStatus; label: string; count: number }> = [
    { key: 'all', label: 'All Slots', count: activeStats.total },
    { key: 'available', label: 'Available', count: activeStats.available },
    { key: 'reserved', label: 'Reserved', count: activeStats.reserved },
    { key: 'occupied', label: 'Occupied', count: activeStats.occupied },
    { key: 'maintenance', label: 'Maintenance', count: activeStats.maintenance },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Book Parking"
        description="Choose between dedicated Car Parking and Bike Parking zones, then click any green available bay to reserve."
      />

      {/* Separated Car vs Bike Tabs */}
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => {
            setCategoryTab('Car');
            setFilter('all');
          }}
          className={`flex items-center justify-between rounded-2xl border-2 p-4 text-left transition-all cursor-pointer ${
            categoryTab === 'Car'
              ? 'border-[#2563EB] bg-blue-50/70 shadow-sm'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                categoryTab === 'Car'
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-slate-100 text-[#142D4E]'
              }`}
            >
              <Car className="h-6 w-6" />
            </div>
            <div>
              <p className="text-base font-bold text-[#142D4E]">Car & SUV Parking</p>
              <p className="text-xs text-slate-500">
                {carSlotStats.total} total bays · Four-wheelers
              </p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
            {carSlotStats.available} Open
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setCategoryTab('Bike');
            setFilter('all');
          }}
          className={`flex items-center justify-between rounded-2xl border-2 p-4 text-left transition-all cursor-pointer ${
            categoryTab === 'Bike'
              ? 'border-[#2563EB] bg-blue-50/70 shadow-sm'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                categoryTab === 'Bike'
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-slate-100 text-[#142D4E]'
              }`}
            >
              <Bike className="h-6 w-6" />
            </div>
            <div>
              <p className="text-base font-bold text-[#142D4E]">Bike Parking</p>
              <p className="text-xs text-slate-500">
                {bikeSlotStats.total} total bays · Two-wheelers
              </p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
            {bikeSlotStats.available} Open
          </span>
        </button>
      </div>

      {/* Category-Specific Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title={`Total ${categoryTab} Slots`}
          value={activeStats.total}
          icon={categoryTab === 'Bike' ? Bike : ParkingSquare}
          tone="navy"
        />
        <MetricCard
          title={`Available ${categoryTab}s`}
          value={activeStats.available}
          icon={CheckCircle2}
          tone="green"
        />
        <MetricCard
          title={`Reserved ${categoryTab}s`}
          value={activeStats.reserved}
          icon={CalendarCheck}
          tone="amber"
        />
        <MetricCard
          title={`Occupied ${categoryTab}s`}
          value={activeStats.occupied}
          icon={ShieldAlert}
          tone="red"
        />
      </div>

      {/* Filters + Legend */}
      <Card className="p-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                filter === f.key
                  ? 'bg-[#142D4E] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {f.label}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  filter === f.key ? 'bg-white/20 text-white' : 'bg-white text-slate-600'
                }`}
              >
                {f.count}
              </span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Available</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Reserved</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-red-500" /> Occupied</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-slate-400" /> Maintenance</span>
        </div>
      </Card>

      {/* Interactive Zones for Selected Category */}
      {filteredSlots.length === 0 ? (
        <EmptyState
          icon={categoryTab === 'Bike' ? Bike : Car}
          title={`No ${categoryTab.toLowerCase()} slots match this filter`}
          description={`Switch filters above or ask the admin to add ${categoryTab.toLowerCase()} slots from Manual Data Entry.`}
        />
      ) : (
        <div className="space-y-6">
          {zones.map((zone) => {
            const zoneSlots = filteredSlots
              .filter((s) => s.zone === zone)
              .sort((a, b) => a.slotNumber.localeCompare(b.slotNumber));

            if (zoneSlots.length === 0) return null;

            const zoneMeta = zoneSlots[0];
            return (
              <Card key={zone} className="p-5">
                <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h2 className="text-base font-bold text-[#142D4E]">
                      Zone {zone} — {categoryTab} Parking
                    </h2>
                    <p className="text-xs text-slate-500">{zoneMeta.location}</p>
                  </div>
                  <span className="text-xs font-medium text-slate-500">
                    {zoneSlots.filter((s) => s.status === 'available').length} available in view
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                  {zoneSlots.map((slot) => (
                    <ParkingSlotCard key={slot.id} slot={slot} onSelect={handleSelectSlot} />
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <BookingModal
        slot={selectedSlot}
        open={bookingModalOpen}
        onOpenChange={setBookingModalOpen}
        userVehicles={myVehicles}
        onConfirmed={(booking) => setConfirmedBooking(booking)}
      />

      <BookingConfirmationModal
        booking={confirmedBooking}
        open={Boolean(confirmedBooking)}
        onOpenChange={(open) => !open && setConfirmedBooking(null)}
      />
    </div>
  );
}
