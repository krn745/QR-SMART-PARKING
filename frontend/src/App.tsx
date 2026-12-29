import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastContainer } from '@/components/common/ToastContainer';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { AppProvider } from '@/context/AppContext';
import { useSmartPark } from '@/hooks/useSmartPark';
import { AdminBookings } from '@/pages/AdminBookings';
import { AdminDashboard } from '@/pages/AdminDashboard';
import { AdminLogin } from '@/pages/AdminLogin';
import { AdminManualEntry } from '@/pages/AdminManualEntry';
import { AdminSettings } from '@/pages/AdminSettings';
import { AdminSlots } from '@/pages/AdminSlots';
import { AdminUsers } from '@/pages/AdminUsers';
import { AdminVehicles } from '@/pages/AdminVehicles';
import { ForgotPassword } from '@/pages/ForgotPassword';
import { Home } from '@/pages/Home';
import { Login } from '@/pages/Login';
import { MyBookings } from '@/pages/MyBookings';
import { MyTickets } from '@/pages/MyTickets';
import { MyVehicles } from '@/pages/MyVehicles';
import { ParkingAvailability } from '@/pages/ParkingAvailability';
import { Payments } from '@/pages/Payments';
import { Profile } from '@/pages/Profile';
import { QRScanner } from '@/pages/QRScanner';
import { Register } from '@/pages/Register';
import { Reports } from '@/pages/Reports';
import { UserDashboard } from '@/pages/UserDashboard';

function ProtectedUser({ children }: { children: React.ReactNode }) {
  const { currentUser } = useSmartPark();
  if (!currentUser) return <Navigate to="/login" replace />;
  if (currentUser.role === 'admin') return <Navigate to="/admin" replace />;
  return <DashboardLayout role="user">{children}</DashboardLayout>;
}

function ProtectedAdmin({ children }: { children: React.ReactNode }) {
  const { currentUser } = useSmartPark();
  if (!currentUser) return <Navigate to="/admin/login" replace />;
  if (currentUser.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return <DashboardLayout role="admin">{children}</DashboardLayout>;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public & Auth */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Driver Dashboard */}
      <Route path="/dashboard" element={<ProtectedUser><UserDashboard /></ProtectedUser>} />
      <Route path="/vehicles" element={<ProtectedUser><MyVehicles /></ProtectedUser>} />
      <Route path="/parking" element={<ProtectedUser><ParkingAvailability /></ProtectedUser>} />
      <Route path="/bookings" element={<ProtectedUser><MyBookings /></ProtectedUser>} />
      <Route path="/tickets" element={<ProtectedUser><MyTickets /></ProtectedUser>} />
      <Route path="/payments" element={<ProtectedUser><Payments scope="user" /></ProtectedUser>} />
      <Route path="/profile" element={<ProtectedUser><Profile /></ProtectedUser>} />

      {/* Admin Dashboard */}
      <Route path="/admin" element={<ProtectedAdmin><AdminDashboard /></ProtectedAdmin>} />
      <Route path="/admin/manual-entry" element={<ProtectedAdmin><AdminManualEntry /></ProtectedAdmin>} />
      <Route path="/admin/slots" element={<ProtectedAdmin><AdminSlots /></ProtectedAdmin>} />
      <Route path="/admin/scanner" element={<ProtectedAdmin><QRScanner /></ProtectedAdmin>} />
      <Route path="/admin/bookings" element={<ProtectedAdmin><AdminBookings /></ProtectedAdmin>} />
      <Route path="/admin/vehicles" element={<ProtectedAdmin><AdminVehicles /></ProtectedAdmin>} />
      <Route path="/admin/users" element={<ProtectedAdmin><AdminUsers /></ProtectedAdmin>} />
      <Route path="/admin/payments" element={<ProtectedAdmin><Payments scope="admin" /></ProtectedAdmin>} />
      <Route path="/admin/reports" element={<ProtectedAdmin><Reports /></ProtectedAdmin>} />
      <Route path="/admin/settings" element={<ProtectedAdmin><AdminSettings /></ProtectedAdmin>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
        <ToastContainer />
      </BrowserRouter>
    </AppProvider>
  );
}
