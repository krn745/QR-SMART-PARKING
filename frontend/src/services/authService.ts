import type { User, UserRole } from '@/types';
import { apiRequest, USE_MOCK_API } from './api';

export interface LoginPayload {
  email: string;
  password: string;
  role?: UserRole;
}

export interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    if (USE_MOCK_API) {
      throw new Error('Use AppContext.login when USE_MOCK_API is enabled.');
    }
    return apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async register(payload: RegisterPayload): Promise<User> {
    if (USE_MOCK_API) {
      throw new Error('Use AppContext.register when USE_MOCK_API is enabled.');
    }
    return apiRequest<User>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async requestPasswordReset(email: string): Promise<{ message: string }> {
    if (USE_MOCK_API) {
      return {
        message: `Demo reset link prepared for ${email}. No real email was sent.`,
      };
    }
    return apiRequest<{ message: string }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },
};
