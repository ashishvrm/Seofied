import type { Metadata } from 'next';
import { OpportunitiesScreen } from '@/features/opportunities/OpportunitiesScreen';

export const metadata: Metadata = { title: 'Opportunities' };

export default function OpportunitiesPage() {
  return <OpportunitiesScreen />;
}
