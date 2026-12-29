import type { Booking } from '@/types';
import { apiRequest, USE_MOCK_API } from './api';

export interface QrVerifyResult {
  valid: boolean;
  booking?: Booking;
  message: string;
}

export const qrService = {
  findBookingByCode(bookings: Booking[], rawInput: string): QrVerifyResult {
    const query = rawInput.trim().toUpperCase();
    if (!query) {
      return { valid: false, message: 'Please enter a booking reference or scan a valid QR code.' };
    }

    const match = bookings.find(
      (b) =>
        b.qrToken.toUpperCase() === query ||
        b.reference.toUpperCase() === query
    );

    if (!match) {
      return {
        valid: false,
        message: `No booking found for "${query}". Please verify the QR pass and try again.`,
      };
    }

    return {
      valid: true,
      booking: match,
      message: `Booking ${match.reference} verified successfully.`,
    };
  },

  async verifyRemote(code: string, token?: string | null): Promise<QrVerifyResult> {
    if (USE_MOCK_API) {
      throw new Error('Use qrService.findBookingByCode when USE_MOCK_API is enabled.');
    }
    return apiRequest<QrVerifyResult>('/qr/verify', {
      method: 'POST',
      token,
      body: JSON.stringify({ code }),
    });
  },
};
