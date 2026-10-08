import type { Metadata } from 'next';
import { WriterScreen } from '@/features/content/writer/WriterScreen';

export const metadata: Metadata = { title: 'AI writer' };

export default function WriterPage() {
  return <WriterScreen />;
}
