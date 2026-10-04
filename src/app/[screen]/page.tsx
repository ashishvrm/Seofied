import { notFound } from 'next/navigation';
import { TITLES } from '@/engine/constants';

export default async function ScreenPage({ params }: { params: Promise<{ screen: string }> }) {
  const { screen } = await params;
  if (!(screen in TITLES)) notFound();
  // The engine lives in the layout so state survives navigation between screens.
  return null;
}
