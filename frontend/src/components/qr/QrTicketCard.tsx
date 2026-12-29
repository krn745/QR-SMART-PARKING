import { Calendar, Clock, Download, MapPin } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { BookingStatusBadge } from '@/components/common/StatusBadge';
import { QrCodeDisplay } from '@/components/qr/QrCodeDisplay';
import { Button } from '@/components/ui/button';
import { downloadParkingTicket } from '@/lib/ticketGenerator';
import { formatDate } from '@/lib/utils';
import type { Booking } from '@/types';

interface QrTicketCardProps {
  booking: Booking;
}

export function QrTicketCard({ booking }: QrTicketCardProps) {
  const isActivePass = booking.status === 'reserved' || booking.status === 'active';

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs flex flex-col">
      {/* Pass header */}
      <div className="flex items-center justify-between bg-[#142D4E] px-5 py-3.5 text-white">
        <BrandLogo variant="light" size="sm" />
        <BookingStatusBadge status={booking.status} />
      </div>
      <div className="h-1 bg-[#2563EB]" />

      {/* Pass body */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Slot Number
            </p>
            <p className="text-3xl font-extrabold text-[#142D4E] tracking-tight">
              {booking.slotNumber}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Reference
            </p>
            <p className="font-mono text-sm font-bold text-[#2563EB]">{booking.reference}</p>
          </div>
        </div>

        {/* Dashed tear line */}
        <div className="my-4 border-t border-dashed border-slate-200 relative">
          <span className="absolute -left-7 -top-2.5 h-5 w-5 rounded-full bg-[#F5F7FA] border border-slate-200" />
          <span className="absolute -right-7 -top-2.5 h-5 w-5 rounded-full bg-[#F5F7FA] border border-slate-200" />
        </div>

        <div className="flex flex-col items-center py-2">
          <div className={isActivePass ? '' : 'opacity-45 grayscale'}>
            <QrCodeDisplay value={booking.qrToken} size={156} />
          </div>
          <p className="mt-2 font-mono text-[11px] font-semibold text-slate-500 break-all text-center">
            {booking.qrToken}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-xs">
          <div>
            <p className="text-slate-400">Vehicle</p>
            <p className="font-semibold text-[#142D4E]">{booking.vehicleNumber}</p>
          </div>
          <div>
            <p className="text-slate-400">Type</p>
            <p className="font-semibold text-[#142D4E]">{booking.vehicleType}</p>
          </div>
          <div className="flex items-center gap-1 text-slate-600">
            <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span>{formatDate(booking.bookingDate)}</span>
          </div>
          <div className="flex items-center gap-1 text-slate-600">
            <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span>{booking.arrivalTime}</span>
          </div>
        </div>

        <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
          <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <span className="truncate">{booking.location}</span>
        </p>

        <Button
          variant={isActivePass ? 'default' : 'outline'}
          className="mt-4 w-full"
          onClick={() => downloadParkingTicket(booking)}
        >
          <Download className="h-4 w-4" /> Download Ticket
        </Button>
      </div>
    </div>
  );
}
