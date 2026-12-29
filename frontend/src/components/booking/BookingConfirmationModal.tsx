import { CheckCircle2, Download, QrCode } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BookingStatusBadge } from '@/components/common/StatusBadge';
import { QrCodeDisplay } from '@/components/qr/QrCodeDisplay';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { downloadParkingTicket } from '@/lib/ticketGenerator';
import { formatDate } from '@/lib/utils';
import type { Booking } from '@/types';

interface BookingConfirmationModalProps {
  booking: Booking | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function BookingConfirmationModal({
  booking,
  open,
  onOpenChange,
}: BookingConfirmationModalProps) {
  if (!booking) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader className="items-center text-center">
          <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <DialogTitle>Booking Confirmed!</DialogTitle>
          <DialogDescription>
            Your unique QR entry pass is ready. Present it at the gate scanner.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <QrCodeDisplay value={booking.qrToken} size={180} />
          <p className="mt-2 font-mono text-xs font-semibold text-slate-600">
            {booking.qrToken}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            Token only — contains no personal information
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 p-4 text-sm">
          <div>
            <p className="text-xs text-slate-500">Booking Reference</p>
            <p className="font-semibold text-[#142D4E]">{booking.reference}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Parking Slot</p>
            <p className="font-bold text-[#2563EB]">{booking.slotNumber}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Vehicle</p>
            <p className="font-semibold text-[#142D4E]">{booking.vehicleNumber}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Status</p>
            <BookingStatusBadge status={booking.status} />
          </div>
          <div>
            <p className="text-xs text-slate-500">Booking Date</p>
            <p className="font-medium text-[#142D4E]">{formatDate(booking.bookingDate)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Expected Arrival</p>
            <p className="font-medium text-[#142D4E]">{booking.arrivalTime}</p>
          </div>
        </div>

        <DialogFooter className="sm:justify-between gap-2">
          <Button
            variant="outline"
            onClick={() => downloadParkingTicket(booking)}
            className="w-full sm:w-auto"
          >
            <Download className="h-4 w-4" /> Download Ticket
          </Button>
          <Button asChild variant="secondary" className="w-full sm:w-auto">
            <Link to="/tickets" onClick={() => onOpenChange(false)}>
              <QrCode className="h-4 w-4" /> View My Tickets
            </Link>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
