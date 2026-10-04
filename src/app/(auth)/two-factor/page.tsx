import type { Metadata } from 'next';
import { TwoFactorForm } from '@/features/auth/components/TwoFactorForm';

export const metadata: Metadata = { title: 'Verify' };

export default function TwoFactorPage() {
  return <TwoFactorForm />;
}
