'use client';

import dynamic from 'next/dynamic';
import { usePathname, useRouter } from 'next/navigation';
import { TITLES } from '@/engine/constants';

// The app is fully interactive and depends on window size and the signed-in session, so it
// renders in the browser only. It lives in the root layout so its state survives navigation.
const Engine = dynamic(() => import('@/engine/Engine'), { ssr: false, loading: () => <div style={{ minHeight: '100vh', background: '#EDF1F4' }} /> });

export default function AppEngine() {
  const router = useRouter();
  const screen = (usePathname() || '/').split('/')[1] || 'portfolio';
  if (!(screen in TITLES)) return null;
  return <Engine screen={screen} navigate={(path) => router.push(path)} />;
}
