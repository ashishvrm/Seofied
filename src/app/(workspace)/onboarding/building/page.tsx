import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ClientReadyScreen } from '@/features/onboarding/ClientReadyScreen';

export const metadata: Metadata = { title: 'Client added' };

export default function ClientReadyPage() {
  // useSearchParams needs a Suspense boundary for static rendering.
  return (
    <Suspense>
      <ClientReadyScreen />
    </Suspense>
  );
}
