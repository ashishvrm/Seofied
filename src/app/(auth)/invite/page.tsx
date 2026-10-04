import type { Metadata } from 'next';
import { AcceptInviteForm } from '@/features/auth/components/AcceptInviteForm';

export const metadata: Metadata = { title: 'Accept invite' };

export default function InvitePage() {
  return <AcceptInviteForm />;
}
