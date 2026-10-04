import type { Metadata } from 'next';
import { EmailLinkHandler } from '@/features/auth/components/EmailLinkHandler';

export const metadata: Metadata = { title: 'Accept invite' };

export default function AcceptEmailLinkPage() {
  return <EmailLinkHandler />;
}
