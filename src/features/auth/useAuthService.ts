'use client';

import { useMemo } from 'react';
import { getBrowserSupabase } from '@/lib/supabase/browserSupabase';
import { AuthService } from './AuthService';

export function useAuthService(): AuthService {
  return useMemo(() => new AuthService(getBrowserSupabase()), []);
}
