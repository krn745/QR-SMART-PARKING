import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';

export function PublicFooter() {
  return (
    <footer className="bg-[#142D4E] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <BrandLogo variant="light" showTagline />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300">
              SmartPark is a modern QR code-based vehicle parking management platform designed
              to streamline slot discovery, online reservations, contactless gate verification,
              and operational analytics.
            </p>
            <p className="mt-3 text-xs text-slate-400">
              B.Tech Final-Year Major Project · Frontend Prototype (FastAPI REST API Ready)
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Platform</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><a href="/#features" className="hover:text-white transition-colors">Features</a></li>
              <li><a href="/#how-it-works" className="hover:text-white transition-colors">How It Works</a></li>
              <li><Link to="/login" className="hover:text-white transition-colors">Driver Login</Link></li>
              <li><Link to="/admin/login" className="hover:text-white transition-colors">Admin Portal</Link></li>
              <li><Link to="/register" className="hover:text-white transition-colors">Create Account</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Contact</h4>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-blue-400" />
                <span>MG Road Tech Corridor, Hyderabad, TS</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-blue-400" />
                <span>support@smartpark.in</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-blue-400" />
                <span>+91 40 2345 6789</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} SmartPark. All rights reserved.</p>
          <p>Smart Parking. Easy Access. Zero Waiting.</p>
        </div>
      </div>
    </footer>
  );
}
