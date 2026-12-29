import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, Download, Plus, QrCode, Search, XCircle } from 'lucide-react';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { EmptyState } from '@/components/common/EmptyState';
import { PageHeader } from '@/components/common/PageHeader';
import { BookingStatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { useSmartPark } from '@/hooks/useSmartPark';
import { downloadParkingTicket } from '@/lib/ticketGenerator';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Booking, BookingStatus } from '@/types';

export function MyBookings() {
  const { currentUser, bookings, cancelBooking, toast } = useSmartPark();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | BookingStatus>('all');
  const [toCancel, setToCancel] = useState<Booking | null>(null);

  const myBookings = useMemo(() => {
    return bookings
      .filter((b) => b.userId === currentUser?.id)
      .filter((b) => (statusFilter === 'all' ? true : b.status === statusFilter))
      .filter((b) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
          b.reference.toLowerCase().includes(q) ||
          b.slotNumber.toLowerCase().includes(q) ||
          b.vehicleNumber.toLowerCase().includes(q)
        );
      });
  }, [bookings, currentUser, search, statusFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Bookings"
        description="Track your upcoming reservations, active sessions, and parking history."
        actions={
          <Button asChild variant="secondary">
            <Link to="/parking">
              <Plus className="h-4 w-4" /> Book Parking
            </Link>
          </Button>
        }
      />

      <Card className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search reference, slot, or vehicle…"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="w-full sm:w-48">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | BookingStatus)}
          >
            <option value="all">All Statuses</option>
            <option value="reserved">Reserved</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="expired">Expired</option>
          </Select>
        </div>
      </Card>

      {myBookings.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No matching bookings"
          description="Try clearing your filters or book a new parking slot."
          action={
            <Button asChild variant="secondary">
              <Link to="/parking">Browse Available Slots</Link>
            </Button>
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-left text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Reference</th>
                  <th className="px-5 py-3.5 font-semibold">Slot</th>
                  <th className="px-5 py-3.5 font-semibold">Vehicle</th>
                  <th className="px-5 py-3.5 font-semibold">Date & Arrival</th>
                  <th className="px-5 py-3.5 font-semibold">Fee</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-[#2563EB]">
                      {b.reference}
                    </td>
                    <td className="px-5 py-4 font-bold text-[#142D4E]">{b.slotNumber}</td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-[#142D4E]">{b.vehicleNumber}</p>
                      <p className="text-xs text-slate-400">{b.vehicleType}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-[#142D4E]">{formatDate(b.bookingDate)}</p>
                      <p className="text-xs text-slate-400">{b.arrivalTime} · {b.durationHours}h</p>
                    </td>
                    <td className="px-5 py-4 font-semibold text-[#142D4E]">
                      {formatCurrency(b.finalFee ?? b.estimatedFee)}
                    </td>
                    <td className="px-5 py-4">
                      <BookingStatusBadge status={b.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => downloadParkingTicket(b)}
                          title="Download QR ticket"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </Button>
                        {(b.status === 'reserved' || b.status === 'active') && (
                          <Button asChild variant="ghost" size="sm" title="View QR ticket">
                            <Link to="/tickets">
                              <QrCode className="h-3.5 w-3.5" />
                            </Link>
                          </Button>
                        )}
                        {b.status === 'reserved' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:bg-red-50 hover:text-red-700"
                            onClick={() => setToCancel(b)}
                          >
                            <XCircle className="h-3.5 w-3.5" /> Cancel
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <ConfirmDialog
        open={Boolean(toCancel)}
        onOpenChange={(open) => !open && setToCancel(null)}
        title="Cancel Reservation?"
        description={`Cancel booking ${toCancel?.reference ?? ''} and release slot ${toCancel?.slotNumber ?? ''}?`}
        confirmLabel="Cancel Booking"
        variant="destructive"
        onConfirm={() => {
          if (toCancel) {
            const res = cancelBooking(toCancel.id);
            if (res.ok) {
              toast({
                title: 'Booking cancelled',
                description: `Slot ${toCancel.slotNumber} is now available again.`,
              });
            }
          }
        }}
      />
    </div>
  );
}
