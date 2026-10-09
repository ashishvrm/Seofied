'use client';

import { useState } from 'react';
import { Accent, Button, DialogForm, EmptyState, FormError, LoadingState, Modal, Text, TextInput, useToast } from '@/components/ui';
import { useClientGoogleMutations, useGooglePropertyOptionsQuery } from '@/data/hooks/useGoogleQueries';
import { GOOGLE_PRODUCT_DEFINITIONS, type GooglePropertyOption, type SyncedGoogleProduct } from '@/domain/integrations/googleProducts';
import { classNames } from '@/lib/ui/classNames';
import styles from './LinkGooglePropertyDialog.module.scss';

type LinkGooglePropertyDialogProps = { clientId: string; clientName: string; product: SyncedGoogleProduct | null; onClose: () => void };

/** Picks the GA4 property or Search Console site that belongs to this client, then syncs it. */
export function LinkGooglePropertyDialog({ product, onClose, ...rest }: LinkGooglePropertyDialogProps) {
  return (
    <Modal isOpen={product !== null} onClose={onClose} label="Link a Google property" width="md">
      {product ? <LinkForm key={product} product={product} onClose={onClose} {...rest} /> : null}
    </Modal>
  );
}

function LinkForm({ clientId, clientName, product, onClose }: Omit<LinkGooglePropertyDialogProps, 'product'> & { product: SyncedGoogleProduct }) {
  const options = useGooglePropertyOptionsQuery(clientId, product);
  const { link, sync } = useClientGoogleMutations(clientId);
  const { showToast } = useToast();
  const [chosen, setChosen] = useState<GooglePropertyOption | null>(null);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState('');
  const label = GOOGLE_PRODUCT_DEFINITIONS[product].label;
  const visible = (options.data?.options ?? []).filter((option) => `${option.name} ${option.detail}`.toLowerCase().includes(filter.trim().toLowerCase()));

  const submit = async () => {
    if (!chosen) return setError(`Choose the ${product === 'ga4' ? 'property' : 'site'} for ${clientName}.`);
    setError('');
    try {
      await link.mutateAsync({ product, option: chosen });
      onClose();
      showToast(`${label} linked. Syncing now…`);
      await sync.mutateAsync(product);
      showToast(`${label} synced — the screens now show ${clientName}’s real numbers.`);
    } catch (thrown) {
      showToast(thrown instanceof Error ? thrown.message : `The ${label} sync failed.`);
    }
  };

  return (
    <DialogForm
      title={
        <>
          Link <Accent>{label}</Accent>
        </>
      }
      description={`Which ${product === 'ga4' ? 'GA4 property' : 'Search Console site'} is ${clientName}’s? Data syncs right away, then daily.`}
      onSubmit={() => void submit()}
      actions={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" isBusy={link.isPending} disabled={!chosen}>
            Link and sync
          </Button>
        </>
      }
    >
      {options.isPending ? <LoadingState message="Asking Google…" /> : null}
      {options.error ? <FormError>{options.error.message}</FormError> : null}
      {options.data && !options.data.options.length ? (
        <EmptyState
          message={`The connected Google account can’t see any ${product === 'ga4' ? 'GA4 properties' : 'verified Search Console sites'}. Give it access in Google, then try again.`}
        />
      ) : null}
      {options.data?.options.length ? (
        <>
          {options.data.options.length > 6 ? (
            <TextInput value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Filter" aria-label="Filter properties" />
          ) : null}
          <ul className={styles.options} role="listbox" aria-label={`${label} properties`}>
            {visible.map((option) => {
              const isChosen = chosen?.propertyId === option.propertyId && chosen.connectionId === option.connectionId;
              return (
                <li key={`${option.connectionId}-${option.propertyId}`}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={isChosen}
                    className={classNames(styles.option, isChosen && styles.chosen)}
                    onClick={() => setChosen(option)}
                  >
                    <span className={styles.name}>{option.name}</span>
                    <Text variant="caption">{option.detail}</Text>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      ) : null}
      <FormError>{error}</FormError>
    </DialogForm>
  );
}
