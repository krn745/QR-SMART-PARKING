import { useState } from 'react';
import { RefreshCcw, Save, Server } from 'lucide-react';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { useSmartPark } from '@/hooks/useSmartPark';
import { API_BASE_URL, USE_MOCK_API } from '@/services/api';

export function AdminSettings() {
  const { pricing, updatePricing, slotStats, resetDemoData, toast } = useSmartPark();
  const [carRate, setCarRate] = useState(String(pricing.carRatePerHour));
  const [bikeRate, setBikeRate] = useState(String(pricing.bikeRatePerHour));
  const [suvRate, setSuvRate] = useState(String(pricing.suvRatePerHour));
  const [holdMins, setHoldMins] = useState(String(pricing.reservationHoldMinutes));
  const [facilityName, setFacilityName] = useState(pricing.facilityName);
  const [facilityAddress, setFacilityAddress] = useState(pricing.facilityAddress);
  const [resetOpen, setResetOpen] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updatePricing({
      carRatePerHour: Math.max(10, Number(carRate) || 40),
      bikeRatePerHour: Math.max(5, Number(bikeRate) || 20),
      suvRatePerHour: Math.max(10, Number(suvRate) || 60),
      reservationHoldMinutes: Math.max(10, Number(holdMins) || 30),
      facilityName: facilityName.trim() || pricing.facilityName,
      facilityAddress: facilityAddress.trim() || pricing.facilityAddress,
    });
    toast({
      title: 'Settings saved',
      description: 'Updated SmartPark hourly pricing and facility info.',
      variant: 'success',
    });
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Admin Settings"
        description="Configure hourly pricing, reservation holds, and facility metadata."
        actions={
          <Button variant="outline" onClick={() => setResetOpen(true)}>
            <RefreshCcw className="h-4 w-4" /> Reset Demo Data
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Parking Pricing & Configuration</CardTitle>
          <CardDescription>Applied automatically to all new parking reservations</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1.5">
                <Label htmlFor="rate-car">Car Rate (₹/hr)</Label>
                <Input id="rate-car" type="number" value={carRate} onChange={(e) => setCarRate(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="rate-bike">Bike Rate (₹/hr)</Label>
                <Input id="rate-bike" type="number" value={bikeRate} onChange={(e) => setBikeRate(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="rate-suv">SUV Rate (₹/hr)</Label>
                <Input id="rate-suv" type="number" value={suvRate} onChange={(e) => setSuvRate(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="hold-mins">Hold Window (min)</Label>
                <Input id="hold-mins" type="number" value={holdMins} onChange={(e) => setHoldMins(e.target.value)} />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="fac-name">Facility Name</Label>
                <Input id="fac-name" value={facilityName} onChange={(e) => setFacilityName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="fac-addr">Facility Address</Label>
                <Input id="fac-addr" value={facilityAddress} onChange={(e) => setFacilityAddress(e.target.value)} />
              </div>
            </div>

            <Button type="submit" variant="secondary">
              <Save className="h-4 w-4" /> Save Configuration
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center gap-2.5">
          <Server className="h-5 w-5 text-[#2563EB]" />
          <div>
            <CardTitle>System & API Integration Information</CardTitle>
            <CardDescription>Ready for Python FastAPI REST backend integration</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs text-slate-400">API Mode</p>
            <p className="font-semibold text-[#142D4E]">{USE_MOCK_API ? 'LocalStorage Mock Prototype' : 'Live FastAPI REST'}</p>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs text-slate-400">Configured API Base URL</p>
            <p className="font-mono text-xs font-semibold text-[#2563EB]">{API_BASE_URL}</p>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs text-slate-400">Total Parking Bays</p>
            <p className="font-semibold text-[#142D4E]">{slotStats.total} slots across Zones A, B, C</p>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs text-slate-400">Application Build</p>
            <p className="font-semibold text-[#142D4E]">SmartPark v1.0 · React + TS + Vite</p>
          </div>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Reset Demo Data?"
        description="This restores the original 30 slots, sample bookings, users, and payments in localStorage."
        confirmLabel="Reset Data"
        variant="destructive"
        onConfirm={resetDemoData}
      />
    </div>
  );
}
