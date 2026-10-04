'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

/**
 * If an email link lands here with its session in the URL fragment (Supabase falls back to the
 * site URL when a redirect isn't allow-listed), hand it to the page that stores the session.
 */
export function EmailLinkForwarder() {
  const router = useRouter();
  useEffect(() => {
    if (window.location.hash.includes('access_token=')) router.replace(`/auth/accept${window.location.hash}`);
  }, [router]);
  return null;
}
