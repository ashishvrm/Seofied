import { redirect } from 'next/navigation';
import { routes } from '@/domain/navigation/routes';

/** A client's own address opens its Home screen. */
export default async function ClientPage({ params }: { params: Promise<{ clientSlug: string }> }) {
  const { clientSlug } = await params;
  redirect(routes.clientScreen({ slug: decodeURIComponent(clientSlug) }, 'overview'));
}
