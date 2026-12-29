import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bike,
  CalendarCheck,
  Car,
  CheckCircle2,
  ClipboardPlus,
  IndianRupee,
  ParkingSquare,
  ScanLine,
  ShieldAlert,
  Users,
} from 'lucide-react';
import {
  DailyRevenueChart,
  MonthlyTrendsChart,
  OccupancyPieChart,
  WeeklyBookingsChart,
} from '@/components/charts/AnalyticsCharts';
import { PageHeader } from '@/components/common/PageHeader';
import { BookingStatusBadge } from '@/components/common/StatusBadge';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MONTHLY_TRENDS_BASELINE, WEEKLY_BOOKINGS_BASELINE } from '@/data/seed';
import { useSmartPark } from '@/hooks/useSmartPark';
import { formatCurrency, formatDate } from '@/lib/utils';

export function AdminDashboard() {
  const { slotStats, carSlotStats, bikeSlotStats, users, bookings, todayRevenue } = useSmartPark();
  const activeBookings = bookings.filter((b) => b.status === 'active' || b.status === 'reserved').length;
  const driverCount = users.filter((u) => u.role === 'user').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Overview"
        description="Real-time operational snapshot across Car and Bike parking zones."
        actions={
          <>
            <Button asChild variant="outline">
              <Link to="/admin/manual-entry">
                <ClipboardPlus className="h-4 w-4" /> Manual Data Entry
              </Link>
            </Button>
            <Button asChild variant="secondary">
              <Link to="/admin/scanner">
                <ScanLine className="h-4 w-4" /> Open QR Scanner
              </Link>
            </Button>
          </>
        }
      />

      {/* Car vs Bike Quick Split */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="p-4 flex items-center justify-between border-l-4 border-l-[#2563EB]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
              <Car className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#142D4E]">Car & SUV Parking</p>
              <p className="text-xs text-slate-500">
                {carSlotStats.available} open · {carSlotStats.reserved} reserved · {carSlotStats.occupied} occupied
              </p>
            </div>
          </div>
          <span className="text-xl font-extrabold text-[#142D4E]">{carSlotStats.total}</span>
        </Card>

        <Card className="p-4 flex items-center justify-between border-l-4 border-l-[#142D4E]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-[#142D4E]">
              <Bike className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#142D4E]">Bike Parking</p>
              <p className="text-xs text-slate-500">
                {bikeSlotStats.available} open · {bikeSlotStats.reserved} reserved · {bikeSlotStats.occupied} occupied
              </p>
            </div>
          </div>
          <span className="text-xl font-extrabold text-[#142D4E]">{bikeSlotStats.total}</span>
        </Card>
      </div>

      {/* Metric cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard title="Total Parking Slots" value={slotStats.total} icon={ParkingSquare} tone="navy" />
        <MetricCard title="Available Slots" value={slotStats.available} subtitle={`${100 - slotStats.occupancyPct}% free`} icon={CheckCircle2} tone="green" />
        <MetricCard title="Occupied Slots" value={slotStats.occupied} icon={ShieldAlert} tone="red" />
        <MetricCard title="Reserved Slots" value={slotStats.reserved} subtitle={`${slotStats.maintenance} in maintenance`} icon={CalendarCheck} tone="amber" />
        <MetricCard title="Registered Users" value={driverCount} icon={Users} tone="blue" />
        <MetricCard title="Active Bookings" value={activeBookings} icon={CalendarCheck} tone="blue" />
        <MetricCard
          title="Today's Revenue"
          value={formatCurrency(todayRevenue)}
          subtitle="Simulated payments recorded today"
          icon={IndianRupee}
          tone="green"
        />
        <MetricCard
          title="Occupancy Rate"
          value={`${slotStats.occupancyPct}%`}
          subtitle="Occupied + reserved bays"
          icon={ParkingSquare}
          tone="navy"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        <DailyRevenueChart data={WEEKLY_BOOKINGS_BASELINE} />
        <WeeklyBookingsChart data={WEEKLY_BOOKINGS_BASELINE} />
        <MonthlyTrendsChart data={MONTHLY_TRENDS_BASELINE} />
        <OccupancyPieChart
          available={slotStats.available}
          reserved={slotStats.reserved}
          occupied={slotStats.occupied}
          maintenance={slotStats.maintenance}
        />
      </div>

      {/* Recent Bookings Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Bookings</CardTitle>
            <CardDescription>Latest reservations across all parking zones</CardDescription>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link to="/admin/bookings">
              Manage All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-100 text-left text-xs uppercase text-slate-400">
                <tr>
                  <th className="pb-3 font-medium">Booking ID</th>
                  <th className="pb-3 font-medium">User</th>
                  <th className="pb-3 font-medium">Vehicle</th>
                  <th className="pb-3 font-medium">Slot</th>
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.slice(0, 6).map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/50">
                    <td className="py-3 font-mono text-xs font-semibold text-[#2563EB]">{b.reference}</td>
                    <td className="py-3 text-[#142D4E] font-medium">{b.userName}</td>
                    <td className="py-3 text-xs text-slate-600">{b.vehicleNumber}</td>
                    <td className="py-3 font-bold text-[#142D4E]">{b.slotNumber}</td>
                    <td className="py-3 text-xs text-slate-500">{formatDate(b.bookingDate)}</td>
                    <td className="py-3"><BookingStatusBadge status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
