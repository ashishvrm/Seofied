import type { Metadata } from 'next';
import { SocialReviewPage } from '@/features/social/review/SocialReviewPage';

export const metadata: Metadata = { title: 'Review a post', robots: { index: false, follow: false } };

export default async function SocialReviewRoute({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <SocialReviewPage token={token} />;
}
