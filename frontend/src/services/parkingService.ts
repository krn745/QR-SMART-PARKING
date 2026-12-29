import type { ParkingSlot, SlotStatus } from '@/types';
import { apiRequest, USE_MOCK_API } from './api';

export const parkingService = {
  async listSlots(token?: string | null): Promise<ParkingSlot[]> {
    if (USE_MOCK_API) return [];
    return apiRequest<ParkingSlot[]>('/slots', { token });
  },

  async createSlot(
    payload: Omit<ParkingSlot, 'id'>,
    token?: string | null
  ): Promise<ParkingSlot> {
    if (USE_MOCK_API) {
      throw new Error('Use AppContext.addSlot when USE_MOCK_API is enabled.');
    }
    return apiRequest<ParkingSlot>('/slots', {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    });
  },

  async updateSlotStatus(
    slotId: string,
    status: SlotStatus,
    token?: string | null
  ): Promise<ParkingSlot> {
    if (USE_MOCK_API) {
      throw new Error('Use AppContext.updateSlot when USE_MOCK_API is enabled.');
    }
    return apiRequest<ParkingSlot>(`/slots/${slotId}/status`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({ status }),
    });
  },
};
