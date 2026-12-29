import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Calculator,
  CalendarCheck,
  Car,
  CheckCircle2,
  MapPin,
  QrCode,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { PublicFooter } from '@/components/layout/PublicFooter';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useSmartPark } from '@/hooks/useSmartPark';

const FEATURES = [
  {
    icon: MapPin,
    title: 'Real-Time Parking Availability',
    description:
      'View live status across zones A, B, and C with clear color indicators for available, reserved, occupied, and maintenance bays.',
  },
  {
    icon: QrCode,
    title: 'QR Code-Based Entry',
    description:
      'Every confirmed booking generates a unique token-based QR pass for quick, contactless entry and exit gate verification.',
  },
  {
    icon: CalendarCheck,
    title: 'Easy Online Reservation',
    description:
      'Reserve your preferred slot in seconds by choosing your registered vehicle, date, arrival time, and parking duration.',
  },
  {
    icon: Calculator,
    title: 'Automated Parking Fee Calculation',
    description:
      'Transparent hourly pricing by vehicle type (Car, Bike, SUV) with instant estimated and exit fee calculation.',
  },
  {
    icon: Car,
    title: 'Secure Vehicle Management',
    description:
      'Store and manage multiple vehicles per account with registration details, type, model, and color.',
  },
  {
    icon: BarChart3,
    title: 'Admin Dashboard and Analytics',
    description:
      'Monitor occupancy, daily revenue, booking trends, slot maintenance, and downloadable CSV reports from one console.',
  },
];

const STEPS = [
  { num: '01', icon: UserPlus, title: 'Register your account', desc: 'Create your driver profile in under a minute.' },
  { num: '02', icon: MapPin, title: 'Select an available slot', desc: 'Pick a green bay from Zones A, B, or C.' },
  { num: '03', icon: CalendarCheck, title: 'Confirm your reservation', desc: 'Choose your vehicle, date, and arrival window.' },
  { num: '04', icon: QrCode, title: 'Receive your unique QR code', desc: 'Download or keep your digital parking pass ready.' },
  { num: '05', icon: ShieldCheck, title: 'Scan QR at entry and exit', desc: 'Fast, paperless verification at the parking gate.' },
];

export function Home() {
  const { slotStats, users, bookings } = useSmartPark();

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col">
      <PublicNavbar />

      {/* Hero Section */}
      <section id="home" className="bg-white border-b border-slate-200/80">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-22">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-semibold text-[#2563EB]">
                <Sparkles className="h-3.5 w-3.5" />
                Smart Parking. Easy Access. Zero Waiting.
              </span>
              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-[#142D4E] sm:text-5xl lg:text-[52px] lg:leading-[1.12]">
                Find Your Parking Spot in Seconds
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Experience smarter parking with real-time slot availability, instant QR code
                booking and hassle-free vehicle entry and exit.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Button asChild size="lg" variant="secondary">
                  <Link to="/register">
                    Book Parking <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <a href="#features">Explore Features</a>
                </Button>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" /> {slotStats.total} Smart Bays
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Token-Based QR Pass
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" /> FastAPI Ready Architecture
                </span>
              </div>
            </div>

            {/* Clean parking-themed illustration */}
            <div className="relative">
              <div className="rounded-2xl border border-slate-200 bg-[#F5F7FA] p-5 shadow-lg">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3.5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Live Parking Grid
                    </p>
                    <p className="text-base font-bold text-[#142D4E]">Zone A — Ground Level</p>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                    {slotStats.available} Open Now
                  </span>
                </div>

                {/* Slot mini grid SVG representation */}
                <div className="mt-4 grid grid-cols-5 gap-2.5">
                  {[
                    { id: 'A01', s: 'bg-red-50 border-red-200 text-red-700' },
                    { id: 'A02', s: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
                    { id: 'A03', s: 'bg-amber-50 border-amber-200 text-amber-700' },
                    { id: 'A04', s: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
                    { id: 'A05', s: 'bg-red-50 border-red-200 text-red-700' },
                    { id: 'B01', s: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
                    { id: 'B02', s: 'bg-red-50 border-red-200 text-red-700' },
                    { id: 'B03', s: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
                    { id: 'B04', s: 'bg-amber-50 border-amber-200 text-amber-700' },
                    { id: 'C03', s: 'bg-slate-100 border-slate-200 text-slate-500' },
                  ].map((item) => (
                    <div
                      key={item.id}
                      className={`flex flex-col items-center justify-center rounded-xl border py-3 ${item.s}`}
                    >
                      <Car className="h-4 w-4 mb-1 opacity-80" />
                      <span className="text-xs font-bold">{item.id}</span>
                    </div>
                  ))}
                </div>

                {/* Floating pass preview card */}
                <div className="mt-4 flex items-center justify-between rounded-xl bg-[#142D4E] p-4 text-white">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-white text-[#142D4E]">
                      <QrCode className="h-7 w-7" />
                    </div>
                    <div>
                      <p className="text-xs text-blue-200">Instant Digital Pass</p>
                      <p className="font-mono text-sm font-bold">SPK-842109 · Slot A02</p>
                    </div>
                  </div>
                  <span className="rounded-lg bg-[#2563EB] px-2.5 py-1 text-xs font-semibold">
                    Verified
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Bar */}
      <section className="bg-[#142D4E] text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div>
            <p className="text-3xl font-extrabold">{slotStats.total}</p>
            <p className="mt-1 text-sm text-slate-300">Managed Parking Slots</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold">{slotStats.available}</p>
            <p className="mt-1 text-sm text-slate-300">Currently Available</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold">{users.length * 120}+</p>
            <p className="mt-1 text-sm text-slate-300">Sample Monthly Drivers</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold">{bookings.length + 1240}+</p>
            <p className="mt-1 text-sm text-slate-300">Sample QR Passes Issued</p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-18 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB]">
            Platform Capabilities
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#142D4E] sm:text-4xl">
            Built for Modern Smart Mobility
          </h2>
          <p className="mt-3 text-slate-600">
            Everything drivers and parking administrators need in a single, reliable interface.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <Card key={f.title} className="p-6 hover:shadow-md transition-shadow">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-[#142D4E]">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">{f.description}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="bg-white border-y border-slate-200/80">
        <div className="mx-auto max-w-7xl px-4 py-18 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB]">
              Simple 5-Step Flow
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#142D4E] sm:text-4xl">
              How SmartPark Works
            </h2>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="rounded-xl border border-slate-200 bg-[#F5F7FA] p-5 flex flex-col"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#2563EB]">STEP {step.num}</span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#142D4E] shadow-xs">
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <h3 className="mt-4 text-sm font-bold text-[#142D4E]">{step.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-18 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2 items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB]">
              About SmartPark
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#142D4E]">
              Designed as a Commercial-Grade Major Project
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              SmartPark eliminates congestion, manual paper ticketing, and parking uncertainty
              by bringing slot discovery, vehicle management, QR-based gate control, and
              revenue analytics into one unified web application.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              This frontend prototype runs cleanly with realistic sample data and modular
              service layers (`api.ts`, `authService.ts`, `parkingService.ts`, `bookingService.ts`,
              `qrService.ts`) ready to connect directly to a Python FastAPI REST backend.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild>
                <Link to="/login">Driver Login</Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/admin/login">Admin Console</Link>
              </Button>
            </div>
          </div>

          <Card className="p-6 bg-white">
            <h3 className="text-base font-semibold text-[#142D4E]">Color-Coded Slot Legend</h3>
            <div className="mt-4 space-y-3">
              {[
                { color: 'bg-emerald-500', label: 'Available', desc: 'Open for immediate online reservation.' },
                { color: 'bg-amber-500', label: 'Reserved', desc: 'Booked with QR pass awaiting gate entry.' },
                { color: 'bg-red-500', label: 'Occupied', desc: 'Vehicle currently parked inside the bay.' },
                { color: 'bg-slate-400', label: 'Maintenance', desc: 'Temporarily closed for upkeep or sensor work.' },
              ].map((row) => (
                <div key={row.label} className="flex items-center gap-3 rounded-lg bg-slate-50 p-3">
                  <span className={`h-3.5 w-3.5 rounded-full shrink-0 ${row.color}`} />
                  <div>
                    <p className="text-sm font-semibold text-[#142D4E]">{row.label}</p>
                    <p className="text-xs text-slate-500">{row.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
