import type { Metadata } from 'next';
import { RankingsScreen } from '@/features/rankings/RankingsScreen';

export const metadata: Metadata = { title: 'Rankings' };

export default function RankingsPage() {
  return <RankingsScreen />;
}
