import type { Metadata } from 'next';
import { SocialScreen } from '@/features/social/SocialScreen';

export const metadata: Metadata = { title: 'Social' };

export default function SocialPage() {
  return <SocialScreen />;
}
