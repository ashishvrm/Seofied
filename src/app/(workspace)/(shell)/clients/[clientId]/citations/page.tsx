import type { Metadata } from 'next';
import { CitationsScreen } from '@/features/citations/CitationsScreen';

export const metadata: Metadata = { title: 'Citations' };

export default function CitationsPage() {
  return <CitationsScreen />;
}
