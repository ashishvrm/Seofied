'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Text } from '@/components/ui';
import { routes } from '@/domain/navigation/routes';
import { AuthFlowError } from '../AuthService';
import { useAuthService } from '../useAuthService';
import { AuthCard } from './AuthCard';

/**
 * Invite emails sent by Seofied carry the session in the URL fragment, which only the browser can
 * read. This stores that session, removes it from the address bar, and continues to the invite.
 */
export function EmailLinkHandler() {
  const auth = useAuthService();
  const router = useRouter();
  const [error, setError] = useState('');

  useEffect(() => {
    const fragment = new URLSearchParams(window.location.hash.slice(1));
    window.history.replaceState(null, '', window.location.pathname);
    const accessToken = fragment.get('access_token');
    const refreshToken = fragment.get('refresh_token');
    if (!accessToken || !refreshToken) {
      router.replace(`${routes.signIn()}?error=link_expired`);
      return;
    }
    auth
      .acceptSessionFromLink(accessToken, refreshToken)
      .then(() => router.replace(routes.invite()))
      .catch((thrown: unknown) => setError(thrown instanceof AuthFlowError ? thrown.message : 'This link didn’t work. Ask for a new invite.'));
  }, [auth, router]);

  return (
    <AuthCard eyebrow="Invitation" title="Opening your invite…">
      <Text variant="lead" tone={error ? 'danger' : 'muted'}>
        {error || 'One moment while we sign you in.'}
      </Text>
    </AuthCard>
  );
}
