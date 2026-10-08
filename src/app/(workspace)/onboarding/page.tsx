import type { Metadata } from 'next';
import { NewClientWizard } from '@/features/onboarding/NewClientWizard';

export const metadata: Metadata = { title: 'New client' };

export default function OnboardingPage() {
  return <NewClientWizard />;
}
