import { Badge } from '@/components/ui/badge';
import type { BookingStatus, PaymentStatus, SlotStatus } from '@/types';

const SLOT_STYLE: Record<SlotStatus, { variant: 'available' | 'reserved' | 'occupied' | 'maintenance'; dot: string; label: string }> = {
  available: { variant: 'available', dot: 'bg-emerald-500', label: 'Available' },
  reserved: { variant: 'reserved', dot: 'bg-amber-500', label: 'Reserved' },
  occupied: { variant: 'occupied', dot: 'bg-red-500', label: 'Occupied' },
  maintenance: { variant: 'maintenance', dot: 'bg-slate-400', label: 'Maintenance' },
};

const BOOKING_STYLE: Record<BookingStatus, { variant: 'available' | 'reserved' | 'occupied' | 'maintenance' | 'blue'; label: string }> = {
  reserved: { variant: 'reserved', label: 'Reserved' },
  active: { variant: 'blue', label: 'Active' },
  completed: { variant: 'available', label: 'Completed' },
  cancelled: { variant: 'maintenance', label: 'Cancelled' },
  expired: { variant: 'occupied', label: 'Expired' },
};

const PAYMENT_STYLE: Record<PaymentStatus, { variant: 'available' | 'reserved' | 'maintenance'; label: string }> = {
  paid: { variant: 'available', label: 'Paid' },
  pending: { variant: 'reserved', label: 'Pending' },
  refunded: { variant: 'maintenance', label: 'Refunded' },
};

export function SlotStatusBadge({ status }: { status: SlotStatus }) {
  const cfg = SLOT_STYLE[status];
  return (
    <Badge variant={cfg.variant}>
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </Badge>
  );
}

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  const cfg = BOOKING_STYLE[status];
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const cfg = PAYMENT_STYLE[status];
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}
