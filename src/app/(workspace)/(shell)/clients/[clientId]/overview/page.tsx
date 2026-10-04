import type { Metadata } from 'next';
import { OverviewScreen } from '@/features/overview/OverviewScreen';

export const metadata: Metadata = { title: 'Home' };

export default function OverviewPage() {
  return <OverviewScreen />;
}
