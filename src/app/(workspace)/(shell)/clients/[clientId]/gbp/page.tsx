import type { Metadata } from 'next';
import { BusinessProfilesScreen } from '@/features/businessProfiles/BusinessProfilesScreen';

export const metadata: Metadata = { title: 'Business profiles' };

export default function BusinessProfilesPage() {
  return <BusinessProfilesScreen />;
}
