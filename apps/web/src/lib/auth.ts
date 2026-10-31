'use client';

import { useQuery } from '@tanstack/react-query';
import type { Role } from '@float/shared';
import { api, USE_MOCKS } from './api';
import { DEMO_USERS } from './mock';

export interface Me {
  id: string;
  name: string;
  email: string;
  role: Role;
  tenant: { id: string; slug: string; name: string; brandName: string | null } | null;
  preferredLang: 'en' | 'hi';
}

export const DEMO_PASSWORD = 'Float@2027';
const MOCK_COOKIE = 'float_at';

function readMockCookie(): string | null {
  const m = document.cookie.match(new RegExp(`(?:^|; )${MOCK_COOKIE}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : null;
}

export async function login(email: string, password: string): Promise<Me> {
  if (USE_MOCKS) {
    const u = DEMO_USERS[email.trim().toLowerCase()];
    if (!u || password !== DEMO_PASSWORD) throw new Error('INVALID');
    document.cookie = `${MOCK_COOKIE}=${encodeURIComponent(email.trim().toLowerCase())}; path=/; max-age=86400; samesite=lax`;
    return meFromEmail(email.trim().toLowerCase())!;
  }
  const { user } = await api.post<{ user: Me }>('/auth/login', { email, password });
  return user;
}

export async function logout() {
  if (USE_MOCKS) {
    document.cookie = `${MOCK_COOKIE}=; path=/; max-age=0`;
    return;
  }
  await api.post('/auth/logout');
}

function meFromEmail(email: string): Me | null {
  const u = DEMO_USERS[email];
  if (!u) return null;
  return {
    id: email,
    name: u.name,
    email,
    role: u.role,
    tenant: u.tenant ? { id: 't1', slug: 'acme', name: 'Acme Retail Pvt Ltd', brandName: 'Acme Retail' } : null,
    preferredLang: 'en',
  };
}

export function useMe() {
  return useQuery<Me | null>({
    queryKey: ['me'],
    queryFn: async () => {
      if (USE_MOCKS) {
        const c = readMockCookie();
        return c ? meFromEmail(c) : null;
      }
      return api.get<Me>('/auth/me').catch(() => null);
    },
    staleTime: 60_000,
  });
}
