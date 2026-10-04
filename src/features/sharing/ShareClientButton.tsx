'use client';

import { useState } from 'react';
import { Button } from '@/components/ui';
import type { ClientSummary } from '@/domain/clients/client';
import { ShareProjectDialog } from './ShareProjectDialog';

/** The top bar's "Share" button for the current client. */
export function ShareClientButton({ client }: { client: ClientSummary }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Share</Button>
      <ShareProjectDialog client={client} isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
