import { CalendarCheck, Download, IndianRupee, ParkingSquare, TrendingUp } from 'lucide-react';
import {
  DailyRevenueChart,
  MonthlyTrendsChart,
  OccupancyPieChart,
} from '@/components/charts/AnalyticsCharts';
import { PageHeader } from '@/components/common/PageHeader';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MONTHLY_TRENDS_BASELINE, WEEKLY_BOOKINGS_BASELINE } from '@/data/seed';
import { useSmartPark } from '@/hooks/useSmartPark';
import { exportToCsv } from '@/lib/csvExport';
import { formatCurrency } from '@/lib/utils';

export function Reports() {
  const { bookings, slotStats, todayRevenue, toast } = useSmartPark();

  const weeklyRevenue = WEEKLY_BOOKINGS_BASELINE.reduce((sum, d) => sum + d.revenue, 0);
  const monthlyRevenue = MONTHLY_TRENDS_BASELINE[MONTHLY_TRENDS_BASELINE.length - 1].revenue;

  const slotCounts = bookings.reduce<Record<string, number>>((acc, b) => {
    acc[b.slotNumber] = (acc[b.slotNumber] || 0) + 1;
    return acc;
  }, {});
  const topSlots = Object.entries(slotCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  const downloadBookingsCsv = () => {
    exportToCsv(
      'smartpark-bookings-report.csv',
      bookings.map((b) => ({
        BookingID: b.reference,
        UserName: b.userName,
        VehicleNumber: b.vehicleNumber,
        VehicleType: b.vehicleType,
        SlotNumber: b.slotNumber,
        BookingDate: b.bookingDate,
        Status: b.status,
        FeeINR: b.finalFee ?? b.estimatedFee,
      }))
    );
    toast({ title: 'Report downloaded', description: 'Saved smartpark-bookings-report.csv', variant: 'success' });
  };

  const downloadRevenueCsv = () => {
    exportToCsv(
      'smartpark-monthly-revenue-report.csv',
      MONTHLY_TRENDS_BASELINE.map((m) => ({
        Month: m.month,
        Bookings: m.bookings,
        RevenueINR: m.revenue,
      }))
    );
    toast({ title: 'Revenue CSV downloaded', description: 'Saved smartpark-monthly-revenue-report.csv', variant: 'success' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        description="Revenue trends, parking utilization, and downloadable CSV reports (mock dataset)."
        actions={
          <>
            <Button variant="outline" onClick={downloadBookingsCsv}>
              <Download className="h-4 w-4" /> Bookings CSV
            </Button>
            <Button variant="secondary" onClick={downloadRevenueCsv}>
              <Download className="h-4 w-4" /> Revenue CSV
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard title="Daily Revenue" value={formatCurrency(todayRevenue)} subtitle="Paid today (simulated)" icon={IndianRupee} tone="green" />
        <MetricCard title="Weekly Revenue" value={formatCurrency(weeklyRevenue)} subtitle="7-day baseline" icon={TrendingUp} tone="blue" />
        <MetricCard title="Monthly Revenue" value={formatCurrency(monthlyRevenue)} subtitle="December baseline" icon={CalendarCheck} tone="navy" />
        <MetricCard title="Parking Utilization" value={`${slotStats.occupancyPct}%`} subtitle={`${slotStats.occupied + slotStats.reserved}/${slotStats.total} bays active`} icon={ParkingSquare} tone="amber" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <DailyRevenueChart data={WEEKLY_BOOKINGS_BASELINE} />
        <MonthlyTrendsChart data={MONTHLY_TRENDS_BASELINE} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <OccupancyPieChart
          available={slotStats.available}
          reserved={slotStats.reserved}
          occupied={slotStats.occupied}
          maintenance={slotStats.maintenance}
        />

        <Card>
          <CardHeader>
            <CardTitle>Most-Used Parking Slots</CardTitle>
            <CardDescription>Top bays ranked by total bookings recorded</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {topSlots.map(([slotNo, count]) => {
              const max = topSlots[0]?.[1] ?? 1;
              const pct = Math.round((count / max) * 100);
              return (
                <div key={slotNo} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-bold text-[#142D4E]">Slot {slotNo}</span>
                    <span className="text-xs font-medium text-slate-500">
                      {count} {count === 1 ? 'booking' : 'bookings'}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#2563EB]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
