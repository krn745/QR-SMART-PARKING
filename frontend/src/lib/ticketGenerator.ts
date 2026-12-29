import QRCode from 'qrcode';
import type { Booking } from '@/types';
import { formatDate } from './utils';

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function generateQrDataUrl(token: string, size = 240): Promise<string> {
  return QRCode.toDataURL(token, {
    width: size,
    margin: 2,
    color: {
      dark: '#142D4E',
      light: '#FFFFFF',
    },
  });
}

export async function downloadParkingTicket(booking: Booking): Promise<void> {
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 980;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Outer background
  ctx.fillStyle = '#F5F7FA';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Card
  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, 40, 40, 640, 900, 24);
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Header band
  ctx.save();
  roundRect(ctx, 40, 40, 640, 150, 24);
  ctx.clip();
  ctx.fillStyle = '#142D4E';
  ctx.fillRect(40, 40, 640, 150);
  ctx.fillStyle = '#2563EB';
  ctx.fillRect(40, 182, 640, 8);
  ctx.restore();

  // SmartPark logo mark
  ctx.fillStyle = '#2563EB';
  roundRect(ctx, 76, 78, 56, 56, 14);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 34px Inter, Arial, sans-serif';
  ctx.fillText('P', 93, 118);

  // Brand title
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 32px Inter, Arial, sans-serif';
  ctx.fillText('SmartPark', 150, 108);
  ctx.fillStyle = '#CBD5E1';
  ctx.font = '16px Inter, Arial, sans-serif';
  ctx.fillText('Digital Parking Entry Pass', 150, 134);

  // Status badge
  const statusText = booking.status.toUpperCase();
  ctx.fillStyle = '#22C55E';
  roundRect(ctx, 515, 88, 128, 36, 18);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 14px Inter, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(statusText, 579, 111);
  ctx.textAlign = 'left';

  // Slot & Ref block
  ctx.fillStyle = '#64748B';
  ctx.font = '600 14px Inter, Arial, sans-serif';
  ctx.fillText('PARKING SLOT', 80, 248);
  ctx.fillText('BOOKING ID', 390, 248);

  ctx.fillStyle = '#142D4E';
  ctx.font = 'bold 48px Inter, Arial, sans-serif';
  ctx.fillText(booking.slotNumber, 80, 298);
  ctx.font = 'bold 28px Inter, Arial, sans-serif';
  ctx.fillText(booking.reference, 390, 292);

  // Divider
  ctx.strokeStyle = '#E2E8F0';
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(76, 332);
  ctx.lineTo(644, 332);
  ctx.stroke();
  ctx.setLineDash([]);

  // QR Image
  const qrDataUrl = await generateQrDataUrl(booking.qrToken, 280);
  const qrImg = new Image();
  await new Promise<void>((resolve, reject) => {
    qrImg.onload = () => resolve();
    qrImg.onerror = () => reject(new Error('Failed to render QR code'));
    qrImg.src = qrDataUrl;
  });

  // QR frame
  ctx.fillStyle = '#F8FAFC';
  roundRect(ctx, 200, 364, 320, 320, 20);
  ctx.fill();
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.drawImage(qrImg, 220, 384, 280, 280);

  // Token under QR
  ctx.fillStyle = '#475569';
  ctx.font = '600 15px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(booking.qrToken, 360, 712);
  ctx.textAlign = 'left';

  // Details grid
  const drawDetail = (label: string, value: string, x: number, y: number) => {
    ctx.fillStyle = '#64748B';
    ctx.font = '600 13px Inter, Arial, sans-serif';
    ctx.fillText(label, x, y);
    ctx.fillStyle = '#142D4E';
    ctx.font = 'bold 18px Inter, Arial, sans-serif';
    ctx.fillText(value, x, y + 26);
  };

  drawDetail('VEHICLE NUMBER', booking.vehicleNumber, 80, 760);
  drawDetail('BOOKING DATE', formatDate(booking.bookingDate), 390, 760);
  drawDetail('ARRIVAL TIME', booking.arrivalTime, 80, 822);
  drawDetail('LOCATION', booking.location, 390, 822);

  // Footer instructions
  ctx.fillStyle = '#F1F5F9';
  roundRect(ctx, 76, 876, 568, 44, 10);
  ctx.fill();
  ctx.fillStyle = '#475569';
  ctx.font = '13px Inter, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    'Scan this QR code at the SmartPark entry and exit gates. Keep this pass ready.',
    360,
    903
  );
  ctx.textAlign = 'left';

  const link = document.createElement('a');
  link.download = `SmartPark-Ticket-${booking.reference}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
