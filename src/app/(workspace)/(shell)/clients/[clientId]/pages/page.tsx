import type { Metadata } from 'next';
import { PagesScreen } from '@/features/pages/PagesScreen';

export const metadata: Metadata = { title: 'Pages' };

export default function PagesPage() {
  return <PagesScreen />;
}
