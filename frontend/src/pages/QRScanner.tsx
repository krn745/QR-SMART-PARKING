import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import {
  Camera,
  CameraOff,
  CheckCircle2,
  LogIn,
  LogOut,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { BookingStatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { useSmartPark } from '@/hooks/useSmartPark';
import { qrService } from '@/services/qrService';
import { formatCurrency } from '@/lib/utils';
import type { Booking } from '@/types';

export function QRScanner() {
  const { bookings, allowEntry, confirmExit, toast } = useSmartPark();
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [scanning, setScanning] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [manualCode, setManualCode] = useState('');
  const [verified, setVerified] = useState<Booking | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        if (scannerRef.current.isScanning) {
          await scannerRef.current.stop();
        }
        scannerRef.current.clear();
      } catch {
        // ignore cleanup errors
      }
      scannerRef.current = null;
    }
    setScanning(false);
  };

  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, []);

  const verifyCode = (raw: string) => {
    const res = qrService.findBookingByCode(bookings, raw);
    if (!res.valid || !res.booking) {
      setVerified(null);
      setFeedback({ type: 'error', message: res.message });
      return;
    }
    setVerified(res.booking);
    setFeedback({ type: 'success', message: res.message });
  };

  const startScanner = async () => {
    setCameraError('');
    setFeedback(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        'Camera access is not supported on this browser or requires HTTPS. Use manual booking reference input instead.'
      );
      return;
    }

    try {
      const instance = new Html5Qrcode('smartpark-qr-reader');
      scannerRef.current = instance;
      await instance.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          setManualCode(decodedText);
          verifyCode(decodedText);
          stopScanner();
        },
        () => {
          // ignore per-frame scan miss
        }
      );
      setScanning(true);
    } catch (err) {
      setCameraError(
        err instanceof Error
          ? `Camera could not be started (${err.message}). Check permissions or enter the booking reference manually.`
          : 'Unable to access camera. Please check browser permissions.'
      );
      setScanning(false);
    }
  };

  const handleEntry = () => {
    if (!verified) return;
    const res = allowEntry(verified.id);
    if (!res.ok || !res.booking) {
      setFeedback({ type: 'error', message: res.error ?? 'Entry failed.' });
      toast({ title: 'Entry rejected', description: res.error, variant: 'error' });
      return;
    }
    setVerified(res.booking);
    setFeedback({ type: 'success', message: `Entry granted! Slot ${res.booking.slotNumber} is now OCCUPIED.` });
    toast({ title: 'Entry allowed', description: `${res.booking.vehicleNumber} checked in.`, variant: 'success' });
  };

  const handleExit = () => {
    if (!verified) return;
    const res = confirmExit(verified.id);
    if (!res.ok || !res.booking) {
      setFeedback({ type: 'error', message: res.error ?? 'Exit failed.' });
      toast({ title: 'Exit rejected', description: res.error, variant: 'error' });
      return;
    }
    setVerified(res.booking);
    setFeedback({
      type: 'success',
      message: `Exit confirmed! Final fee: ${formatCurrency(res.booking.finalFee ?? res.booking.estimatedFee)}. Slot ${res.booking.slotNumber} is now AVAILABLE.`,
    });
    toast({ title: 'Exit confirmed', description: `Slot ${res.booking.slotNumber} released.`, variant: 'success' });
  };

  const sampleReserved = bookings.find((b) => b.status === 'reserved');
  const sampleActive = bookings.find((b) => b.status === 'active');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin QR Gate Scanner"
        description="Scan a driver's QR parking pass via camera or verify using the booking reference."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Camera + Manual Verification */}
        <Card>
          <CardHeader>
            <CardTitle>Gate Scanner</CardTitle>
            <CardDescription>Supports rear cameras on mobile and webcam on desktop</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="overflow-hidden rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 min-h-[260px] flex flex-col items-center justify-center p-4">
              <div id="smartpark-qr-reader" className={scanning ? 'w-full' : 'hidden'} />
              {!scanning && (
                <div className="text-center">
                  <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#142D4E]/10 text-[#142D4E]">
                    <Camera className="h-7 w-7" />
                  </div>
                  <p className="text-sm font-semibold text-[#142D4E]">Camera Preview Inactive</p>
                  <p className="mt-1 text-xs text-slate-500 max-w-xs">
                    Click Start Scanner to activate camera permissions and scan a QR ticket.
                  </p>
                </div>
              )}
            </div>

            {cameraError && (
              <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{cameraError}</span>
              </div>
            )}

            <div className="flex flex-wrap gap-2.5">
              {!scanning ? (
                <Button variant="secondary" onClick={startScanner}>
                  <Camera className="h-4 w-4" /> Start Scanner
                </Button>
              ) : (
                <Button variant="destructive" onClick={stopScanner}>
                  <CameraOff className="h-4 w-4" /> Stop Scanner
                </Button>
              )}
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-2.5">
              <Label htmlFor="manual-ref">Manual Booking Reference or QR Token</Label>
              <div className="flex gap-2">
                <Input
                  id="manual-ref"
                  placeholder="e.g. SPK-842109 or SPK-TKN-..."
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                />
                <Button onClick={() => verifyCode(manualCode)}>
                  <Search className="h-4 w-4" /> Verify QR
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 pt-1 text-xs text-slate-500">
                <span>Quick demo:</span>
                {sampleReserved && (
                  <button
                    type="button"
                    onClick={() => {
                      setManualCode(sampleReserved.reference);
                      verifyCode(sampleReserved.reference);
                    }}
                    className="font-mono font-semibold text-[#2563EB] hover:underline cursor-pointer"
                  >
                    {sampleReserved.reference} (Reserved)
                  </button>
                )}
                {sampleActive && (
                  <button
                    type="button"
                    onClick={() => {
                      setManualCode(sampleActive.reference);
                      verifyCode(sampleActive.reference);
                    }}
                    className="font-mono font-semibold text-[#2563EB] hover:underline cursor-pointer"
                  >
                    {sampleActive.reference} (Active)
                  </button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Verification Result */}
        <Card>
          <CardHeader>
            <CardTitle>Verification Result</CardTitle>
            <CardDescription>Review pass details before allowing entry or exit</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {feedback && (
              <div
                className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-sm ${
                  feedback.type === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-red-200 bg-red-50 text-red-700'
                }`}
              >
                {feedback.type === 'success' ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
                ) : (
                  <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5" />
                )}
                <p className="font-medium">{feedback.message}</p>
              </div>
            )}

            {verified ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm">
                  <div>
                    <p className="text-xs text-slate-500">Booking ID</p>
                    <p className="font-mono font-bold text-[#2563EB]">{verified.reference}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Booking Status</p>
                    <div className="mt-0.5">
                      <BookingStatusBadge status={verified.status} />
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">User Name</p>
                    <p className="font-semibold text-[#142D4E]">{verified.userName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Vehicle Number</p>
                    <p className="font-mono font-semibold text-[#142D4E]">{verified.vehicleNumber}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Parking Slot</p>
                    <p className="text-xl font-extrabold text-[#142D4E]">{verified.slotNumber}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Estimated / Final Fee</p>
                    <p className="font-bold text-[#142D4E]">
                      {formatCurrency(verified.finalFee ?? verified.estimatedFee)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Button
                    variant="success"
                    size="lg"
                    disabled={verified.status !== 'reserved'}
                    onClick={handleEntry}
                  >
                    <LogIn className="h-4 w-4" /> Allow Entry
                  </Button>
                  <Button
                    variant="default"
                    size="lg"
                    disabled={verified.status !== 'active'}
                    onClick={handleExit}
                  >
                    <LogOut className="h-4 w-4" /> Confirm Exit
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-14 text-center text-slate-400">
                <Search className="h-8 w-8 mb-2 opacity-60" />
                <p className="text-sm font-medium text-slate-500">Awaiting QR verification</p>
                <p className="text-xs mt-1">Scan a QR pass or verify a reference code on the left.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
