import type { Metadata } from 'next';
import { LocalScreen } from '@/features/local/LocalScreen';

export const metadata: Metadata = { title: 'Local' };

export default function LocalPage() {
  return <LocalScreen />;
}
