import type { Metadata } from 'next';
import { BrandPanel } from '@/features/auth/components/BrandPanel';
import { EmailLinkForwarder } from '@/features/auth/components/EmailLinkForwarder';
import { SignInPanel } from '@/features/auth/components/SignInPanel';
import styles from './LoginPage.module.scss';

export const metadata: Metadata = { title: 'Sign in' };

const ERROR_MESSAGES: Record<string, string> = {
  link_expired: 'That sign-in link has expired or was already used. Sign in again, or ask for a new invite.',
  no_workspace: 'Your account isn’t part of a workspace yet. Ask your admin to add your email to the team.',
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main className={styles.layout}>
      <EmailLinkForwarder />
      <BrandPanel />
      <SignInPanel initialError={(error && ERROR_MESSAGES[error]) || ''} />
    </main>
  );
}
