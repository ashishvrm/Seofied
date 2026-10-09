import type { Metadata } from 'next';
import { AdsScreen } from '@/features/ads/AdsScreen';

export const metadata: Metadata = { title: 'Ads' };

export default function AdsPage() {
  return <AdsScreen />;
}
