import { useMemo, useState } from 'react';
import { Eye, Search } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { BookingStatusBadge } from '@/components/common/StatusBadge';
import { QrCodeDisplay } from '@/components/qr/QrCodeDisplay';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input, Select } from '@/components/ui/input';
import { useSmartPark } from '@/hooks/useSmartPark';
import { formatCurrency, formatDate, formatDateTime } from '@/lib/utils';
import type { Booking, BookingStatus } from '@/types';

export function AdminBookings() {
  const { bookings } = useSmartPark();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | BookingStatus>('all');
  const [selected, setSelected] = useState<Booking | null>(null);

  const filtered = useMemo(() => {
    return bookings
      .filter((b) => (statusFilter === 'all' ? true : b.status === statusFilter))
      .filter((b) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
          b.reference.toLowerCase().includes(q) ||
          b.userName.toLowerCase().includes(q) ||
          b.vehicleNumber.toLowerCase().includes(q) ||
          b.slotNumber.toLowerCase().includes(q)
        );
      });
  }, [bookings, statusFilter, search]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Booking Management"
        description="Search, filter, and inspect every parking reservation and gate timestamp."
      />

      <Card className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search booking ID, user, vehicle, slot…"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select
          className="w-full sm:w-48"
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
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3.5 font-semibold">Booking ID</th>
                <th className="px-4 py-3.5 font-semibold">User Name</th>
                <th className="px-4 py-3.5 font-semibold">Vehicle Number</th>
                <th className="px-4 py-3.5 font-semibold">Slot</th>
                <th className="px-4 py-3.5 font-semibold">Booking Date</th>
                <th className="px-4 py-3.5 font-semibold">Entry Time</th>
                <th className="px-4 py-3.5 font-semibold">Exit Time</th>
                <th className="px-4 py-3.5 font-semibold">Status</th>
                <th className="px-4 py-3.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#2563EB]">{b.reference}</td>
                  <td className="px-4 py-3.5 font-medium text-[#142D4E]">{b.userName}</td>
                  <td className="px-4 py-3.5 font-mono text-xs text-slate-600">{b.vehicleNumber}</td>
                  <td className="px-4 py-3.5 font-bold text-[#142D4E]">{b.slotNumber}</td>
                  <td className="px-4 py-3.5 text-xs text-slate-600">{formatDate(b.bookingDate)}</td>
                  <td className="px-4 py-3.5 text-xs text-slate-500">{formatDateTime(b.entryTime)}</td>
                  <td className="px-4 py-3.5 text-xs text-slate-500">{formatDateTime(b.exitTime)}</td>
                  <td className="px-4 py-3.5"><BookingStatusBadge status={b.status} /></td>
                  <td className="px-4 py-3.5 text-right">
                    <Button variant="ghost" size="sm" onClick={() => setSelected(b)}>
                      <Eye className="h-3.5 w-3.5" /> View
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Booking Details — {selected?.reference}</DialogTitle>
            <DialogDescription>{selected?.location}</DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="flex justify-center">
                <QrCodeDisplay value={selected.qrToken} size={160} />
              </div>
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-xs">
                <div><span className="text-slate-400">User</span><p className="font-semibold text-[#142D4E]">{selected.userName}</p></div>
                <div><span className="text-slate-400">Vehicle</span><p className="font-mono font-semibold text-[#142D4E]">{selected.vehicleNumber}</p></div>
                <div><span className="text-slate-400">Slot</span><p className="font-bold text-[#2563EB]">{selected.slotNumber}</p></div>
                <div><span className="text-slate-400">Fee</span><p className="font-bold text-[#142D4E]">{formatCurrency(selected.finalFee ?? selected.estimatedFee)}</p></div>
                <div><span className="text-slate-400">Entry</span><p className="text-[#142D4E]">{formatDateTime(selected.entryTime)}</p></div>
                <div><span className="text-slate-400">Exit</span><p className="text-[#142D4E]">{formatDateTime(selected.exitTime)}</p></div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
