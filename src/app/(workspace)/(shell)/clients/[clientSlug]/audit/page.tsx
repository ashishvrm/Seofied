import type { Metadata } from 'next';
import { SiteHealthScreen } from '@/features/siteHealth/SiteHealthScreen';

export const metadata: Metadata = { title: 'Site health' };

export default function SiteHealthPage() {
  return <SiteHealthScreen />;
}
