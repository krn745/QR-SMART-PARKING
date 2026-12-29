import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  CalendarCheck,
  Car,
  CheckCircle2,
  Clock,
  ParkingSquare,
  QrCode,
} from 'lucide-react';
import { BookingStatusBadge } from '@/components/common/StatusBadge';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { WeeklyBookingsChart } from '@/components/charts/AnalyticsCharts';
import { QrCodeDisplay } from '@/components/qr/QrCodeDisplay';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useSmartPark } from '@/hooks/useSmartPark';
import { formatDate } from '@/lib/utils';

export function UserDashboard() {
  const {
    currentUser,
    bookings,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
    slotStats,
  } = useSmartPark();

  const myBookings = bookings.filter((b) => b.userId === currentUser?.id);
  const activeBookings = myBookings.filter((b) => b.status === 'active' || b.status === 'reserved');
  const completedBookings = myBookings.filter((b) => b.status === 'completed');
  const totalHours = myBookings.reduce((sum, b) => sum + b.durationHours, 0);
  const currentSession = activeBookings[0];

  const myNotifications = notifications.filter(
    (n) => n.userId === 'all' || n.userId === currentUser?.id
  );

  const activityData = [
    { day: 'Mon', bookings: myBookings.length > 0 ? 1 : 0 },
    { day: 'Tue', bookings: 0 },
    { day: 'Wed', bookings: completedBookings.length > 0 ? 1 : 0 },
    { day: 'Thu', bookings: 1 },
    { day: 'Fri', bookings: activeBookings.length },
    { day: 'Sat', bookings: completedBookings.length },
    { day: 'Sun', bookings: Math.max(0, myBookings.length - completedBookings.length) },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col gap-4 rounded-2xl bg-[#142D4E] p-6 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">
            Driver Dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
            Welcome back, {currentUser?.name.split(' ')[0] ?? 'Driver'}!
          </h1>
          <p className="mt-1.5 text-sm text-slate-300">
            {slotStats.available} of {slotStats.total} parking bays are currently open for instant reservation.
          </p>
        </div>
        <Button asChild variant="secondary" size="lg" className="shrink-0">
          <Link to="/parking">
            <ParkingSquare className="h-4 w-4" /> Quick Book Parking
          </Link>
        </Button>
      </div>

      {/* Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Total Bookings"
          value={myBookings.length}
          subtitle="All reservations on your account"
          icon={CalendarCheck}
          tone="navy"
        />
        <MetricCard
          title="Active Bookings"
          value={activeBookings.length}
          subtitle="Reserved or currently parked"
          icon={QrCode}
          tone="blue"
        />
        <MetricCard
          title="Completed Bookings"
          value={completedBookings.length}
          subtitle="Finished parking sessions"
          icon={CheckCircle2}
          tone="green"
        />
        <MetricCard
          title="Total Parking Hours"
          value={`${totalHours} hrs`}
          subtitle="Across all reservations"
          icon={Clock}
          tone="amber"
        />
      </div>

      {/* Active Session + Notifications */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Current Active Parking Session</CardTitle>
              <CardDescription>Show this QR code at the entry or exit gate</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link to="/tickets">
                All Tickets <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {currentSession ? (
              <div className="flex flex-col gap-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center">
                <QrCodeDisplay value={currentSession.qrToken} size={132} />
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xl font-bold text-[#142D4E]">
                      Slot {currentSession.slotNumber}
                    </span>
                    <BookingStatusBadge status={currentSession.status} />
                  </div>
                  <p className="text-sm text-slate-600">{currentSession.location}</p>
                  <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
                    <div>
                      <span className="text-slate-400">Booking Ref</span>
                      <p className="font-mono font-semibold text-[#2563EB]">{currentSession.reference}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Vehicle</span>
                      <p className="font-semibold text-[#142D4E]">{currentSession.vehicleNumber}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Date</span>
                      <p className="font-medium text-[#142D4E]">{formatDate(currentSession.bookingDate)}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Arrival Time</span>
                      <p className="font-medium text-[#142D4E]">{currentSession.arrivalTime}</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-10 text-center">
                <Car className="h-8 w-8 text-slate-400" />
                <p className="mt-2 text-sm font-semibold text-[#142D4E]">No active session right now</p>
                <p className="mt-1 text-xs text-slate-500">Reserve an available parking bay to receive a QR pass.</p>
                <Button asChild size="sm" variant="secondary" className="mt-4">
                  <Link to="/parking">Book a Slot</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#2563EB]" />
              <CardTitle>Notifications</CardTitle>
            </div>
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
            >
              Mark all read
            </button>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {myNotifications.slice(0, 4).map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => markNotificationRead(n.id)}
                className={`w-full rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                  n.read ? 'border-slate-100 bg-white' : 'border-blue-100 bg-blue-50/50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-[#142D4E]">{n.title}</p>
                  {!n.read && <span className="h-2 w-2 shrink-0 rounded-full bg-[#2563EB] mt-1" />}
                </div>
                <p className="mt-1 text-xs text-slate-500 leading-relaxed">{n.message}</p>
              </button>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Activity Chart + Recent History */}
      <div className="grid gap-6 lg:grid-cols-2">
        <WeeklyBookingsChart data={activityData} />

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Booking History</CardTitle>
              <CardDescription>Your latest reservations and statuses</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link to="/bookings">View All</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-left text-xs uppercase text-slate-400">
                    <th className="pb-2.5 font-medium">Reference</th>
                    <th className="pb-2.5 font-medium">Slot</th>
                    <th className="pb-2.5 font-medium">Vehicle</th>
                    <th className="pb-2.5 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {myBookings.slice(0, 5).map((b) => (
                    <tr key={b.id}>
                      <td className="py-3 font-mono text-xs font-semibold text-[#2563EB]">{b.reference}</td>
                      <td className="py-3 font-semibold text-[#142D4E]">{b.slotNumber}</td>
                      <td className="py-3 text-xs text-slate-600">{b.vehicleNumber}</td>
                      <td className="py-3"><BookingStatusBadge status={b.status} /></td>
                    </tr>
                  ))}
                  {myBookings.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-xs text-slate-400">
                        No bookings yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
