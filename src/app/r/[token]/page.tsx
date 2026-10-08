import type { Metadata } from 'next';
import { SharedReportPage } from '@/features/reports/SharedReportPage';

export const metadata: Metadata = { title: 'Report', robots: { index: false, follow: false } };

export default async function SharedReportRoute({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <SharedReportPage token={token} />;
}
