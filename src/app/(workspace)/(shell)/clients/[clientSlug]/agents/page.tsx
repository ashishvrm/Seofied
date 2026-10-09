import type { Metadata } from 'next';
import { AgentsScreen } from '@/features/agents/AgentsScreen';

export const metadata: Metadata = { title: 'Agents' };

export default function AgentsPage() {
  return <AgentsScreen />;
}
