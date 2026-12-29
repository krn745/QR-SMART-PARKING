import { useEffect, useState } from 'react';
import { generateQrDataUrl } from '@/lib/ticketGenerator';
import { cn } from '@/lib/utils';

interface QrCodeDisplayProps {
  value: string;
  size?: number;
  className?: string;
}

export function QrCodeDisplay({ value, size = 180, className }: QrCodeDisplayProps) {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    generateQrDataUrl(value, size * 2)
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [value, size]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className={cn(
          'flex items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-xs text-slate-400',
          className
        )}
      >
        Generating QR…
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt={`QR code for ${value}`}
      width={size}
      height={size}
      className={cn('rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs', className)}
    />
  );
}
