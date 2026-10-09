import type { Metadata } from 'next';
import { CompetitorsScreen } from '@/features/competitors/CompetitorsScreen';

export const metadata: Metadata = { title: 'Competitors' };

export default function CompetitorsPage() {
  return <CompetitorsScreen />;
}
