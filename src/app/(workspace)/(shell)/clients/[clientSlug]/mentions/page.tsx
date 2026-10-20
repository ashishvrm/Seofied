import type { Metadata } from 'next';
import { MentionsScreen } from '@/features/mentions/MentionsScreen';

export const metadata: Metadata = { title: 'Mentions' };

export default function MentionsPage() {
  return <MentionsScreen />;
}
