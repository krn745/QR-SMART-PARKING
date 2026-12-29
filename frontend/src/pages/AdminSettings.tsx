import { useState } from 'react';
import { Eye, EyeOff, RefreshCcw, Save, Server, ShieldCheck } from 'lucide-react';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { useSmartPark } from '@/hooks/useSmartPark';
import { API_BASE_URL, USE_MOCK_API } from '@/services/api';

export function AdminSettings() {
  const { currentUser, updateProfile, pricing, updatePricing, slotStats, resetDemoData, toast } =
    useSmartPark();

  // Admin account & login credentials state
  const [adminName, setAdminName] = useState(currentUser?.name ?? '');
  const [adminEmail, setAdminEmail] = useState(currentUser?.email ?? '');
  const [adminPhone, setAdminPhone] = useState(currentUser?.phone ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [accountError, setAccountError] = useState('');

  // Parking pricing & facility state
  const [carRate, setCarRate] = useState(String(pricing.carRatePerHour));
  const [bikeRate, setBikeRate] = useState(String(pricing.bikeRatePerHour));
  const [suvRate, setSuvRate] = useState(String(pricing.suvRatePerHour));
  const [holdMins, setHoldMins] = useState(String(pricing.reservationHoldMinutes));
  const [facilityName, setFacilityName] = useState(pricing.facilityName);
  const [facilityAddress, setFacilityAddress] = useState(pricing.facilityAddress);
  const [resetOpen, setResetOpen] = useState(false);

  const handleSaveAdminAccount = (e: React.FormEvent) => {
    e.preventDefault();
    setAccountError('');

    if (adminName.trim().length < 2) {
      setAccountError('Admin name must be at least 2 characters.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(adminEmail.trim())) {
      setAccountError('Please enter a valid admin login email.');
      return;
    }

    const wantsPasswordChange = Boolean(currentPassword || newPassword || confirmPassword);
    if (wantsPasswordChange) {
      if (currentUser && currentPassword !== currentUser.password) {
        setAccountError('Current password is incorrect.');
        return;
      }
      if (newPassword.length < 8) {
        setAccountError('New password must be at least 8 characters long.');
        return;
      }
      if (newPassword !== confirmPassword) {
        setAccountError('New password and confirm password do not match.');
        return;
      }
    }

    const res = updateProfile({
      name: adminName,
      email: adminEmail,
      phone: adminPhone,
      ...(wantsPasswordChange ? { password: newPassword } : {}),
    });

    if (!res.ok) {
      setAccountError(res.error ?? 'Could not update admin account.');
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    toast({
      title: 'Admin login details updated',
      description: wantsPasswordChange
        ? 'Your admin name, email, and password have been updated.'
        : 'Your admin profile details have been updated.',
      variant: 'success',
    });
  };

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
        description="Manage admin login credentials, hourly pricing, reservation holds, and facility metadata."
        actions={
          <Button variant="outline" onClick={() => setResetOpen(true)}>
            <RefreshCcw className="h-4 w-4" /> Reset Demo Data
          </Button>
        }
      />

      {/* Admin Name, Email & Password */}
      <Card>
        <CardHeader className="flex flex-row items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#142D4E]/10 text-[#142D4E]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <CardTitle>Admin Account &amp; Login Credentials</CardTitle>
            <CardDescription>
              Change the administrator display name, login email, and password
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveAdminAccount} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="admin-acc-name">Admin Name</Label>
                <Input
                  id="admin-acc-name"
                  placeholder="Enter admin name"
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="admin-acc-phone">Phone Number</Label>
                <Input
                  id="admin-acc-phone"
                  type="tel"
                  placeholder="9000011122"
                  value={adminPhone}
                  onChange={(e) => setAdminPhone(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="admin-acc-email">Admin Login Email</Label>
              <Input
                id="admin-acc-email"
                type="email"
                placeholder="admin@smartpark.in"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                required
              />
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Change Admin Password (Optional)
                </p>
                <button
                  type="button"
                  onClick={() => setShowPasswords((s) => !s)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
                >
                  {showPasswords ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" /> Hide Passwords
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" /> Show Passwords
                    </>
                  )}
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="admin-cur-pw">Current Password</Label>
                  <Input
                    id="admin-cur-pw"
                    type={showPasswords ? 'text' : 'password'}
                    placeholder="Current password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="admin-new-pw">New Password</Label>
                  <Input
                    id="admin-new-pw"
                    type={showPasswords ? 'text' : 'password'}
                    placeholder="Min 8 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="admin-cfm-pw">Confirm Password</Label>
                  <Input
                    id="admin-cfm-pw"
                    type={showPasswords ? 'text' : 'password'}
                    placeholder="Re-enter new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {accountError && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {accountError}
              </p>
            )}

            <Button type="submit" variant="secondary">
              <Save className="h-4 w-4" /> Update Admin Login Details
            </Button>
          </form>
        </CardContent>
      </Card>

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
