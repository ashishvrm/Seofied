import type { Metadata } from 'next';
import { AiAnswersScreen } from '@/features/aiAnswers/AiAnswersScreen';

export const metadata: Metadata = { title: 'AI answers' };

export default function AiAnswersPage() {
  return <AiAnswersScreen />;
}
