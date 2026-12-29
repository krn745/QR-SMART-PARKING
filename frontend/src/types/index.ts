export type UserRole = 'user' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
  createdAt: string;
  avatarInitials?: string;
}

export type VehicleType = 'Car' | 'Bike' | 'SUV';

export interface Vehicle {
  id: string;
  userId: string;
  registrationNumber: string;
  type: VehicleType;
  model: string;
  color: string;
  createdAt: string;
}

export type SlotStatus = 'available' | 'reserved' | 'occupied' | 'maintenance';
export type SlotZone = 'A' | 'B' | 'C';

export interface ParkingSlot {
  id: string;
  slotNumber: string; // e.g., A01
  zone: SlotZone;
  location: string;
  floor: string;
  supportedType: 'Car' | 'Bike' | 'SUV' | 'Any';
  status: SlotStatus;
  hourlyRate?: number;
  notes?: string;
}

export type BookingStatus = 'reserved' | 'active' | 'completed' | 'cancelled' | 'expired';

export interface Booking {
  id: string;
  reference: string;
  qrToken: string;
  userId: string;
  userName: string;
  vehicleId: string;
  vehicleNumber: string;
  vehicleType: VehicleType;
  slotId: string;
  slotNumber: string;
  location: string;
  bookingDate: string; // YYYY-MM-DD
  arrivalTime: string; // HH:mm
  durationHours: number;
  estimatedFee: number;
  finalFee?: number;
  entryTime?: string | null;
  exitTime?: string | null;
  status: BookingStatus;
  createdAt: string;
}

export type PaymentMethod = 'UPI' | 'Card' | 'Cash';
export type PaymentStatus = 'paid' | 'pending' | 'refunded';

export interface Payment {
  id: string;
  transactionId: string;
  bookingId: string;
  bookingReference: string;
  userId: string;
  userName: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  paymentDate: string;
}

export interface NotificationItem {
  id: string;
  userId: string; // 'all' or user ID
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning';
  read: boolean;
  createdAt: string;
}

export interface PricingSettings {
  carRatePerHour: number;
  bikeRatePerHour: number;
  suvRatePerHour: number;
  reservationHoldMinutes: number;
  facilityName: string;
  facilityAddress: string;
  contactEmail: string;
  contactPhone: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: 'default' | 'success' | 'error' | 'warning';
}

export interface AuthSession {
  userId: string;
  role: UserRole;
  token: string;
  rememberMe: boolean;
}
