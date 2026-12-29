import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_PRICING,
  SEED_BOOKINGS,
  SEED_NOTIFICATIONS,
  SEED_PAYMENTS,
  SEED_SLOTS,
  SEED_USERS,
  SEED_VEHICLES,
} from '@/data/seed';
import { calculateEstimatedFee, generateQrToken, generateReference, getTodayISO } from '@/lib/utils';
import type {
  AuthSession,
  Booking,
  NotificationItem,
  ParkingSlot,
  Payment,
  PaymentMethod,
  PricingSettings,
  SlotStatus,
  ToastMessage,
  User,
  UserRole,
  Vehicle,
  VehicleType,
} from '@/types';

const STORAGE_KEY = 'smartpark_state_v1';
const SESSION_KEY = 'smartpark_session_v1';

interface PersistedState {
  users: User[];
  vehicles: Vehicle[];
  slots: ParkingSlot[];
  bookings: Booking[];
  payments: Payment[];
  notifications: NotificationItem[];
  pricing: PricingSettings;
}

function getInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed.slots?.length && parsed.users?.length) {
        return parsed;
      }
    }
  } catch {
    // fallback to seed state
  }
  return {
    users: SEED_USERS,
    vehicles: SEED_VEHICLES,
    slots: SEED_SLOTS,
    bookings: SEED_BOOKINGS,
    payments: SEED_PAYMENTS,
    notifications: SEED_NOTIFICATIONS,
    pricing: DEFAULT_PRICING,
  };
}

function getInitialSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY) ?? sessionStorage.getItem(SESSION_KEY);
    if (raw) {
      return JSON.parse(raw) as AuthSession;
    }
  } catch {
    // ignore
  }
  return null;
}

interface RegisterInput {
  name: string;
  email: string;
  phone: string;
  password: string;
}

interface VehicleInput {
  registrationNumber: string;
  type: VehicleType;
  model: string;
  color: string;
}

interface CreateBookingInput {
  slotId: string;
  vehicleId: string;
  bookingDate: string;
  arrivalTime: string;
  durationHours: number;
  paymentMethod?: PaymentMethod;
}

interface AppContextValue extends PersistedState {
  session: AuthSession | null;
  currentUser: User | null;
  toasts: ToastMessage[];
  toast: (msg: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;

  // Auth
  login: (email: string, password: string, rememberMe?: boolean, requiredRole?: UserRole) => { ok: boolean; error?: string; user?: User };
  register: (input: RegisterInput) => { ok: boolean; error?: string; user?: User };
  logout: () => void;
  updateProfile: (updates: Partial<Pick<User, 'name' | 'email' | 'phone' | 'password'>>) => { ok: boolean; error?: string };

  // Vehicles
  addVehicle: (input: VehicleInput) => Vehicle;
  updateVehicle: (id: string, input: Partial<VehicleInput>) => void;
  deleteVehicle: (id: string) => void;

  // Slots
  addSlot: (slot: Omit<ParkingSlot, 'id'>) => { ok: boolean; error?: string };
  updateSlot: (id: string, updates: Partial<Omit<ParkingSlot, 'id'>>) => void;
  setSlotStatus: (id: string, status: SlotStatus) => void;

  // Bookings & QR
  createBooking: (input: CreateBookingInput) => { ok: boolean; error?: string; booking?: Booking };
  cancelBooking: (bookingId: string) => { ok: boolean; error?: string };
  allowEntry: (bookingId: string) => { ok: boolean; error?: string; booking?: Booking };
  confirmExit: (bookingId: string) => { ok: boolean; error?: string; booking?: Booking };

  // Payments
  markPaymentPaid: (paymentId: string, method?: PaymentMethod) => void;

  // Notifications & Settings
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updatePricing: (updates: Partial<PricingSettings>) => void;
  resetDemoData: () => void;

  // Derived metrics (single source of truth)
  slotStats: {
    total: number;
    available: number;
    reserved: number;
    occupied: number;
    maintenance: number;
    occupancyPct: number;
  };
  todayRevenue: number;
}

export const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(getInitialState);
  const [session, setSession] = useState<AuthSession | null>(getInitialSession);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (msg: Omit<ToastMessage, 'id'>) => {
      const id = `tst-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { ...msg, id }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const currentUser = useMemo(() => {
    if (!session) return null;
    return state.users.find((u) => u.id === session.userId) ?? null;
  }, [session, state.users]);

  const login = useCallback(
    (email: string, password: string, rememberMe = true, requiredRole?: UserRole) => {
      const normalized = email.trim().toLowerCase();
      const user = state.users.find((u) => u.email.toLowerCase() === normalized);
      if (!user || user.password !== password) {
        return { ok: false, error: 'Invalid email or password.' };
      }
      if (requiredRole && user.role !== requiredRole) {
        return {
          ok: false,
          error:
            requiredRole === 'admin'
              ? 'This account does not have administrator access.'
              : 'Please sign in through the Admin Login portal.',
        };
      }
      const nextSession: AuthSession = {
        userId: user.id,
        role: user.role,
        token: `demo-jwt-${user.id}-${Date.now()}`,
        rememberMe,
      };
      setSession(nextSession);
      try {
        if (rememberMe) {
          localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
          sessionStorage.removeItem(SESSION_KEY);
        } else {
          sessionStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
          localStorage.removeItem(SESSION_KEY);
        }
      } catch {
        // ignore
      }
      return { ok: true, user };
    },
    [state.users]
  );

  const register = useCallback(
    (input: RegisterInput) => {
      const normalized = input.email.trim().toLowerCase();
      if (state.users.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, error: 'An account with this email already exists.' };
      }
      const newUser: User = {
        id: `usr-${Date.now()}`,
        name: input.name.trim(),
        email: normalized,
        phone: input.phone.trim(),
        password: input.password,
        role: 'user',
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        users: [...prev.users, newUser],
        notifications: [
          {
            id: `ntf-${Date.now()}`,
            userId: newUser.id,
            title: 'Welcome to SmartPark',
            message: 'Add your first vehicle and reserve a parking slot to receive your QR pass.',
            type: 'success',
            read: false,
            createdAt: new Date().toISOString(),
          },
          ...prev.notifications,
        ],
      }));
      return { ok: true, user: newUser };
    },
    [state.users]
  );

  const logout = useCallback(() => {
    setSession(null);
    try {
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
  }, []);

  const updateProfile = useCallback(
    (updates: Partial<Pick<User, 'name' | 'email' | 'phone' | 'password'>>) => {
      if (!currentUser) return { ok: false, error: 'Not signed in.' };
      if (updates.email) {
        const normalized = updates.email.trim().toLowerCase();
        const taken = state.users.some(
          (u) => u.id !== currentUser.id && u.email.toLowerCase() === normalized
        );
        if (taken) return { ok: false, error: 'Email is already in use by another account.' };
      }
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id
            ? {
                ...u,
                ...updates,
                name: updates.name?.trim() ?? u.name,
                email: updates.email?.trim().toLowerCase() ?? u.email,
                phone: updates.phone?.trim() ?? u.phone,
              }
            : u
        ),
      }));
      return { ok: true };
    },
    [currentUser, state.users]
  );

  const addVehicle = useCallback(
    (input: VehicleInput): Vehicle => {
      const vehicle: Vehicle = {
        id: `veh-${Date.now()}`,
        userId: currentUser?.id ?? 'usr-1',
        registrationNumber: input.registrationNumber.trim().toUpperCase(),
        type: input.type,
        model: input.model.trim(),
        color: input.color.trim(),
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        vehicles: [vehicle, ...prev.vehicles],
      }));
      return vehicle;
    },
    [currentUser]
  );

  const updateVehicle = useCallback((id: string, input: Partial<VehicleInput>) => {
    setState((prev) => ({
      ...prev,
      vehicles: prev.vehicles.map((v) =>
        v.id === id
          ? {
              ...v,
              ...input,
              registrationNumber: input.registrationNumber
                ? input.registrationNumber.trim().toUpperCase()
                : v.registrationNumber,
            }
          : v
      ),
    }));
  }, []);

  const deleteVehicle = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      vehicles: prev.vehicles.filter((v) => v.id !== id),
    }));
  }, []);

  const addSlot = useCallback(
    (slot: Omit<ParkingSlot, 'id'>) => {
      const normalized = slot.slotNumber.trim().toUpperCase();
      if (state.slots.some((s) => s.slotNumber.toUpperCase() === normalized)) {
        return { ok: false, error: `Slot ${normalized} already exists.` };
      }
      const newSlot: ParkingSlot = {
        ...slot,
        id: `slot-${normalized}-${Date.now()}`,
        slotNumber: normalized,
      };
      setState((prev) => ({
        ...prev,
        slots: [...prev.slots, newSlot],
      }));
      return { ok: true };
    },
    [state.slots]
  );

  const updateSlot = useCallback((id: string, updates: Partial<Omit<ParkingSlot, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      slots: prev.slots.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    }));
  }, []);

  const setSlotStatus = useCallback((id: string, status: SlotStatus) => {
    setState((prev) => ({
      ...prev,
      slots: prev.slots.map((s) => (s.id === id ? { ...s, status } : s)),
    }));
  }, []);

  const createBooking = useCallback(
    (input: CreateBookingInput) => {
      if (!currentUser) return { ok: false, error: 'Please sign in to book a parking slot.' };
      const slot = state.slots.find((s) => s.id === input.slotId);
      if (!slot) return { ok: false, error: 'Parking slot not found.' };
      if (slot.status !== 'available') {
        return { ok: false, error: `Slot ${slot.slotNumber} is currently ${slot.status} and cannot be booked.` };
      }
      const vehicle = state.vehicles.find((v) => v.id === input.vehicleId);
      if (!vehicle) return { ok: false, error: 'Please select a valid vehicle.' };

      const fee = calculateEstimatedFee(vehicle.type, input.durationHours, state.pricing);
      const bookingId = `bkg-${Date.now()}`;
      const reference = generateReference('SPK');
      const booking: Booking = {
        id: bookingId,
        reference,
        qrToken: generateQrToken(),
        userId: currentUser.id,
        userName: currentUser.name,
        vehicleId: vehicle.id,
        vehicleNumber: vehicle.registrationNumber,
        vehicleType: vehicle.type,
        slotId: slot.id,
        slotNumber: slot.slotNumber,
        location: slot.location,
        bookingDate: input.bookingDate || getTodayISO(),
        arrivalTime: input.arrivalTime,
        durationHours: input.durationHours,
        estimatedFee: fee,
        entryTime: null,
        exitTime: null,
        status: 'reserved',
        createdAt: new Date().toISOString(),
      };

      const payment: Payment = {
        id: `pay-${Date.now()}`,
        transactionId: generateReference('TXN'),
        bookingId,
        bookingReference: reference,
        userId: currentUser.id,
        userName: currentUser.name,
        amount: fee,
        method: input.paymentMethod ?? 'UPI',
        status: 'pending',
        paymentDate: new Date().toISOString(),
      };

      const notification: NotificationItem = {
        id: `ntf-${Date.now()}`,
        userId: currentUser.id,
        title: `Booking Confirmed: Slot ${slot.slotNumber}`,
        message: `Your pass ${reference} for ${vehicle.registrationNumber} is ready in My QR Tickets.`,
        type: 'success',
        read: false,
        createdAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        slots: prev.slots.map((s) => (s.id === slot.id ? { ...s, status: 'reserved' } : s)),
        bookings: [booking, ...prev.bookings],
        payments: [payment, ...prev.payments],
        notifications: [notification, ...prev.notifications],
      }));

      return { ok: true, booking };
    },
    [currentUser, state.pricing, state.slots, state.vehicles]
  );

  const cancelBooking = useCallback(
    (bookingId: string) => {
      const booking = state.bookings.find((b) => b.id === bookingId);
      if (!booking) return { ok: false, error: 'Booking not found.' };
      if (booking.status !== 'reserved') {
        return { ok: false, error: 'Only reserved bookings can be cancelled.' };
      }
      setState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId ? { ...b, status: 'cancelled' } : b
        ),
        slots: prev.slots.map((s) =>
          s.id === booking.slotId ? { ...s, status: 'available' } : s
        ),
        payments: prev.payments.map((p) =>
          p.bookingId === bookingId && p.status === 'pending'
            ? { ...p, status: 'refunded' }
            : p
        ),
      }));
      return { ok: true };
    },
    [state.bookings]
  );

  const allowEntry = useCallback(
    (bookingId: string) => {
      const booking = state.bookings.find((b) => b.id === bookingId);
      if (!booking) return { ok: false, error: 'Booking not found.' };
      if (booking.status !== 'reserved') {
        return {
          ok: false,
          error: `Entry rejected. Booking status is "${booking.status}".`,
        };
      }
      const updated: Booking = {
        ...booking,
        status: 'active',
        entryTime: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) => (b.id === bookingId ? updated : b)),
        slots: prev.slots.map((s) =>
          s.id === booking.slotId ? { ...s, status: 'occupied' } : s
        ),
      }));
      return { ok: true, booking: updated };
    },
    [state.bookings]
  );

  const confirmExit = useCallback(
    (bookingId: string) => {
      const booking = state.bookings.find((b) => b.id === bookingId);
      if (!booking) return { ok: false, error: 'Booking not found.' };
      if (booking.status !== 'active') {
        return {
          ok: false,
          error: `Exit rejected. Booking must be active (currently "${booking.status}").`,
        };
      }
      const now = new Date();
      const elapsedHours = booking.entryTime
        ? Math.max(1, Math.ceil((now.getTime() - new Date(booking.entryTime).getTime()) / 3600000))
        : booking.durationHours;
      const finalFee = Math.max(
        booking.estimatedFee,
        calculateEstimatedFee(booking.vehicleType, elapsedHours, state.pricing)
      );
      const updated: Booking = {
        ...booking,
        status: 'completed',
        exitTime: now.toISOString(),
        finalFee,
      };
      setState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) => (b.id === bookingId ? updated : b)),
        slots: prev.slots.map((s) =>
          s.id === booking.slotId ? { ...s, status: 'available' } : s
        ),
        payments: prev.payments.map((p) =>
          p.bookingId === bookingId ? { ...p, amount: finalFee, status: 'paid', paymentDate: now.toISOString() } : p
        ),
      }));
      return { ok: true, booking: updated };
    },
    [state.bookings, state.pricing]
  );

  const markPaymentPaid = useCallback((paymentId: string, method?: PaymentMethod) => {
    setState((prev) => ({
      ...prev,
      payments: prev.payments.map((p) =>
        p.id === paymentId
          ? {
              ...p,
              status: 'paid',
              method: method ?? p.method,
              paymentDate: new Date().toISOString(),
            }
          : p
      ),
    }));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const updatePricing = useCallback((updates: Partial<PricingSettings>) => {
    setState((prev) => ({
      ...prev,
      pricing: { ...prev.pricing, ...updates },
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh: PersistedState = {
      users: SEED_USERS,
      vehicles: SEED_VEHICLES,
      slots: SEED_SLOTS,
      bookings: SEED_BOOKINGS,
      payments: SEED_PAYMENTS,
      notifications: SEED_NOTIFICATIONS,
      pricing: DEFAULT_PRICING,
    };
    setState(fresh);
    toast({
      title: 'Demo data reset',
      description: 'Restored initial 30 parking slots, users, bookings, and reports.',
      variant: 'success',
    });
  }, [toast]);

  const slotStats = useMemo(() => {
    const total = state.slots.length;
    const available = state.slots.filter((s) => s.status === 'available').length;
    const reserved = state.slots.filter((s) => s.status === 'reserved').length;
    const occupied = state.slots.filter((s) => s.status === 'occupied').length;
    const maintenance = state.slots.filter((s) => s.status === 'maintenance').length;
    const occupancyPct = total > 0 ? Math.round(((occupied + reserved) / total) * 100) : 0;
    return { total, available, reserved, occupied, maintenance, occupancyPct };
  }, [state.slots]);

  const todayRevenue = useMemo(() => {
    const todayStr = new Date().toDateString();
    return state.payments
      .filter((p) => p.status === 'paid' && new Date(p.paymentDate).toDateString() === todayStr)
      .reduce((acc, p) => acc + p.amount, 0);
  }, [state.payments]);

  const value = useMemo<AppContextValue>(
    () => ({
      ...state,
      session,
      currentUser,
      toasts,
      toast,
      dismissToast,
      login,
      register,
      logout,
      updateProfile,
      addVehicle,
      updateVehicle,
      deleteVehicle,
      addSlot,
      updateSlot,
      setSlotStatus,
      createBooking,
      cancelBooking,
      allowEntry,
      confirmExit,
      markPaymentPaid,
      markNotificationRead,
      markAllNotificationsRead,
      updatePricing,
      resetDemoData,
      slotStats,
      todayRevenue,
    }),
    [
      state,
      session,
      currentUser,
      toasts,
      toast,
      dismissToast,
      login,
      register,
      logout,
      updateProfile,
      addVehicle,
      updateVehicle,
      deleteVehicle,
      addSlot,
      updateSlot,
      setSlotStatus,
      createBooking,
      cancelBooking,
      allowEntry,
      confirmExit,
      markPaymentPaid,
      markNotificationRead,
      markAllNotificationsRead,
      updatePricing,
      resetDemoData,
      slotStats,
      todayRevenue,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
