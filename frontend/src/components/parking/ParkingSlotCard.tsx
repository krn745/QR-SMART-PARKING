import { Bike, Car, Wrench } from 'lucide-react';
import type { ParkingSlot } from '@/types';
import { cn } from '@/lib/utils';

interface ParkingSlotCardProps {
  slot: ParkingSlot;
  onSelect: (slot: ParkingSlot) => void;
}

const CARD_STYLE = {
  available: {
    border: 'border-emerald-200 hover:border-emerald-500 hover:shadow-md cursor-pointer bg-white',
    bar: 'bg-emerald-500',
    badge: 'bg-emerald-50 text-emerald-700',
    label: 'Available',
  },
  reserved: {
    border: 'border-amber-200 bg-amber-50/40 cursor-not-allowed opacity-90',
    bar: 'bg-amber-500',
    badge: 'bg-amber-100/80 text-amber-800',
    label: 'Reserved',
  },
  occupied: {
    border: 'border-red-200 bg-red-50/40 cursor-not-allowed opacity-90',
    bar: 'bg-red-500',
    badge: 'bg-red-100/80 text-red-700',
    label: 'Occupied',
  },
  maintenance: {
    border: 'border-slate-200 bg-slate-100/70 cursor-not-allowed opacity-80',
    bar: 'bg-slate-400',
    badge: 'bg-slate-200/80 text-slate-600',
    label: 'Maintenance',
  },
};

export function ParkingSlotCard({ slot, onSelect }: ParkingSlotCardProps) {
  const style = CARD_STYLE[slot.status];
  const isAvailable = slot.status === 'available';

  return (
    <button
      type="button"
      onClick={() => onSelect(slot)}
      aria-label={`Slot ${slot.slotNumber} - ${style.label}`}
      className={cn(
        'group relative flex flex-col justify-between overflow-hidden rounded-xl border-2 p-3.5 text-left transition-all',
        style.border
      )}
    >
      <div className={cn('absolute inset-x-0 top-0 h-1', style.bar)} />
      <div className="flex items-start justify-between w-full mt-1">
        <span className="text-lg font-bold tracking-tight text-[#142D4E]">{slot.slotNumber}</span>
        {slot.status === 'maintenance' ? (
          <Wrench className="h-4 w-4 text-slate-400" />
        ) : slot.supportedType === 'Bike' ? (
          <Bike className="h-4 w-4 text-slate-400" />
        ) : (
          <Car className="h-4 w-4 text-slate-400" />
        )}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 w-full">
        <span className={cn('inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold', style.badge)}>
          {style.label}
        </span>
        <span className="text-[11px] font-medium text-slate-400">
          {slot.supportedType === 'Any' ? 'All' : slot.supportedType}
        </span>
      </div>

      {isAvailable && (
        <span className="mt-2 text-[11px] font-medium text-[#2563EB] opacity-0 group-hover:opacity-100 transition-opacity">
          Click to reserve →
        </span>
      )}
    </button>
  );
}
