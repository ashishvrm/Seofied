import type { Metadata } from 'next';
import { TopicResearchScreen } from '@/features/topics/TopicResearchScreen';

export const metadata: Metadata = { title: 'Topic research' };

export default function TopicsPage() {
  return <TopicResearchScreen />;
}
