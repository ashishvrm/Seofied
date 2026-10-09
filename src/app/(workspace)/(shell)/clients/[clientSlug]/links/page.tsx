import type { Metadata } from 'next';
import { LinksScreen } from '@/features/links/LinksScreen';

export const metadata: Metadata = { title: 'Links' };

export default function LinksPage() {
  return <LinksScreen />;
}
