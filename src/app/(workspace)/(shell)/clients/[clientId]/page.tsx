import { redirect } from 'next/navigation';
import { routes } from '@/domain/navigation/routes';

/** A client's own address opens its Home screen. */
export default async function ClientPage({ params }: { params: Promise<{ clientId: string }> }) {
  const { clientId } = await params;
  redirect(routes.clientScreen(clientId, 'overview'));
}
