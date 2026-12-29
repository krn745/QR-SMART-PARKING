import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { ParkingSlot, PricingSettings, VehicleType } from '@/types';

export function isBikeCategory(type: VehicleType | ParkingSlot['supportedType']): boolean {
  return type === 'Bike';
}

export function getSlotCategory(slot: Pick<ParkingSlot, 'supportedType'>): 'Car' | 'Bike' {
  return slot.supportedType === 'Bike' ? 'Bike' : 'Car';
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(isoOrDate: string): string {
  if (!isoOrDate) return '-';
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return isoOrDate;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(iso?: string | null): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getHourlyRate(vehicleType: VehicleType, pricing: PricingSettings): number {
  switch (vehicleType) {
    case 'Bike':
      return pricing.bikeRatePerHour;
    case 'SUV':
      return pricing.suvRatePerHour;
    case 'Car':
    default:
      return pricing.carRatePerHour;
  }
}

export function calculateEstimatedFee(
  vehicleType: VehicleType,
  durationHours: number,
  pricing: PricingSettings
): number {
  const hours = Math.max(1, Math.ceil(durationHours));
  return hours * getHourlyRate(vehicleType, pricing);
}

export function generateReference(prefix = 'SPK'): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${num}`;
}

export function generateQrToken(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let part = '';
  for (let i = 0; i < 16; i++) {
    part += chars[Math.floor(Math.random() * chars.length)];
  }
  return `SPK-TKN-${part}`;
}

export function getTodayISO(): string {
  return new Date().toISOString().split('T')[0];
}
