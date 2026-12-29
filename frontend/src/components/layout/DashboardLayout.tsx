import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  CalendarCheck,
  Car,
  ClipboardPlus,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  ParkingSquare,
  QrCode,
  ScanLine,
  Settings,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { useSmartPark } from '@/hooks/useSmartPark';
import { cn } from '@/lib/utils';

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
}

const USER_NAV: NavItem[] = [
  { label: 'Overview', to: '/dashboard', icon: LayoutDashboard, end: true },
  { label: 'My Vehicles', to: '/vehicles', icon: Car },
  { label: 'Book Parking', to: '/parking', icon: ParkingSquare },
  { label: 'My Bookings', to: '/bookings', icon: CalendarCheck },
  { label: 'My QR Tickets', to: '/tickets', icon: QrCode },
  { label: 'Payment History', to: '/payments', icon: CreditCard },
  { label: 'Profile', to: '/profile', icon: UserCircle },
];

const ADMIN_NAV: NavItem[] = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Manual Data Entry', to: '/admin/manual-entry', icon: ClipboardPlus },
  { label: 'Parking Slots', to: '/admin/slots', icon: ParkingSquare },
  { label: 'QR Scanner', to: '/admin/scanner', icon: ScanLine },
  { label: 'Bookings', to: '/admin/bookings', icon: CalendarCheck },
  { label: 'Vehicles', to: '/admin/vehicles', icon: Car },
  { label: 'Users', to: '/admin/users', icon: Users },
  { label: 'Payments', to: '/admin/payments', icon: CreditCard },
  { label: 'Reports', to: '/admin/reports', icon: BarChart3 },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
];

interface DashboardLayoutProps {
  role: 'user' | 'admin';
  children: React.ReactNode;
}

export function DashboardLayout({ role, children }: DashboardLayoutProps) {
  const { currentUser, logout, notifications, toast } = useSmartPark();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = role === 'admin' ? ADMIN_NAV : USER_NAV;
  const unreadCount = notifications.filter(
    (n) => !n.read && (n.userId === 'all' || n.userId === currentUser?.id)
  ).length;

  const handleLogout = () => {
    logout();
    toast({ title: 'Signed out', description: 'You have been logged out of SmartPark.', variant: 'default' });
    navigate(role === 'admin' ? '/admin/login' : '/login');
  };

  const initials = (currentUser?.name || (role === 'admin' ? 'Admin' : 'User'))
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0E2038]/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#142D4E] text-white transition-transform duration-200 lg:static lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-16 items-center justify-between px-5 border-b border-white/10">
          <Link to="/" onClick={() => setSidebarOpen(false)}>
            <BrandLogo variant="light" size="sm" />
          </Link>
          <button
            type="button"
            className="rounded-lg p-1 text-slate-300 hover:bg-white/10 lg:hidden cursor-pointer"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-4 pt-4 pb-2">
          <span className="inline-flex items-center rounded-md bg-white/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-blue-200">
            {role === 'admin' ? 'Admin Portal' : 'Driver Portal'}
          </span>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-[#2563EB] text-white shadow-xs'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden cursor-pointer"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 rounded-full bg-blue-50 border border-blue-200/70 px-3 py-1 text-xs font-medium text-[#2563EB]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
              Frontend Prototype · Mock Local Data (FastAPI Ready)
            </div>
          </div>

          <div className="flex items-center gap-3">
            {role === 'user' && (
              <Link
                to="/dashboard"
                className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-[#142D4E]"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 flex h-2 w-2 rounded-full bg-red-500" />
                )}
              </Link>
            )}
            <Link
              to={role === 'admin' ? '/admin/settings' : '/profile'}
              className="flex items-center gap-2.5 rounded-lg px-2 py-1 hover:bg-slate-50 transition-colors"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#142D4E] text-xs font-semibold text-white">
                {initials}
              </div>
              <div className="hidden sm:block text-left leading-tight">
                <p className="text-sm font-semibold text-[#142D4E]">{currentUser?.name}</p>
                <p className="text-xs text-slate-500 capitalize">{currentUser?.role}</p>
              </div>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
