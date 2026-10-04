import type { Metadata } from 'next';
import { PortfolioScreen } from '@/features/portfolio/PortfolioScreen';

export const metadata: Metadata = { title: 'All clients' };

export default function PortfolioPage() {
  return <PortfolioScreen />;
}
