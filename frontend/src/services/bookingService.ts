import type { Booking, PaymentMethod } from '@/types';
import { apiRequest, USE_MOCK_API } from './api';

export interface CreateBookingPayload {
  slotId: string;
  vehicleId: string;
  bookingDate: string;
  arrivalTime: string;
  durationHours: number;
  paymentMethod?: PaymentMethod;
}

export const bookingService = {
  async listMyBookings(token?: string | null): Promise<Booking[]> {
    if (USE_MOCK_API) return [];
    return apiRequest<Booking[]>('/bookings/me', { token });
  },

  async listAllBookings(token?: string | null): Promise<Booking[]> {
    if (USE_MOCK_API) return [];
    return apiRequest<Booking[]>('/bookings', { token });
  },

  async createBooking(
    payload: CreateBookingPayload,
    token?: string | null
  ): Promise<Booking> {
    if (USE_MOCK_API) {
      throw new Error('Use AppContext.createBooking when USE_MOCK_API is enabled.');
    }
    return apiRequest<Booking>('/bookings', {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    });
  },

  async cancelBooking(bookingId: string, token?: string | null): Promise<void> {
    if (USE_MOCK_API) {
      throw new Error('Use AppContext.cancelBooking when USE_MOCK_API is enabled.');
    }
    await apiRequest(`/bookings/${bookingId}/cancel`, {
      method: 'POST',
      token,
    });
  },
};
