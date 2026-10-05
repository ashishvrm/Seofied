import type { Metadata } from 'next';
import { ContentScreen } from '@/features/content/ContentScreen';

export const metadata: Metadata = { title: 'Content' };

export default function ContentPage() {
  return <ContentScreen />;
}
