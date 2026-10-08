'use client';

import { useState } from 'react';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  ConfirmDialog,
  DialogForm,
  EmptyState,
  Field,
  FormError,
  Modal,
  SegmentedControl,
  Text,
  TextInput,
  useToast,
} from '@/components/ui';
import { useApiKeysQuery, useWorkspaceAdminMutations } from '@/data/hooks/useWorkspaceAdminQueries';
import { isLiveKey, type ApiKey } from '@/domain/workspace/apiKey';
import { formatRelativeTimeInline, formatShortDate } from '@/lib/format/formatters';
import { useOrigin } from '@/lib/hooks/useOrigin';
import { ApiRequestError } from '@/lib/http/ApiClient';
import { useWorkspace } from '../../workspace/WorkspaceProvider';
import styles from './SettingsTabs.module.scss';

const ENVIRONMENTS = [
  { value: 'live', label: 'Live' },
  { value: 'test', label: 'Test' },
] as const;

/** Keys for the read-only Seofied API. A key is shown once; only its hash is kept. Admins only. */
export function ApiKeysTab() {
  const { session } = useWorkspace();
  const { workspaceId } = session.membership;
  const { showToast } = useToast();
  const keys = useApiKeysQuery(workspaceId);
  const { revokeApiKey } = useWorkspaceAdminMutations(workspaceId);
  const [isCreating, setIsCreating] = useState(false);
  const [revoking, setRevoking] = useState<ApiKey | null>(null);
  const origin = useOrigin();

  const revoke = () => {
    if (!revoking) return;
    revokeApiKey.mutate(revoking.id, {
      onSuccess: () => showToast(`“${revoking.name}” revoked. Requests using it now fail.`),
      onError: () => showToast('We couldn’t revoke the key.'),
      onSettled: () => setRevoking(null),
    });
  };

  return (
    <>
      <Card>
        <CardHeader
          title="API keys"
          description="Read your clients and tracked keywords from your own tools."
          action={
            <Button size="sm" variant="primary" onClick={() => setIsCreating(true)}>
              Create key
            </Button>
          }
        />
        {keys.isError ? (
          <EmptyState tone="error" message="We couldn’t load the API keys." />
        ) : keys.data?.length ? (
          <ul className={styles.list}>
            {keys.data.map((key) => (
              <li key={key.id} className={styles.row}>
                <span className={styles.rowText}>
                  <span className={styles.rowTitle}>
                    {key.name}
                    <Badge color={isLiveKey(key) ? 'chart-3' : 'muted'}>{isLiveKey(key) ? 'Live' : 'Test'}</Badge>
                    {key.revokedAt ? <Badge color="danger">Revoked</Badge> : null}
                  </span>
                  <Text variant="mono">{key.keyPrefix}</Text>
                  <Text variant="meta">
                    Created {formatShortDate(key.createdAt)} · {key.lastUsedAt ? `last used ${formatRelativeTimeInline(key.lastUsedAt)}` : 'never used'}
                  </Text>
                </span>
                {key.revokedAt ? null : (
                  <Button size="sm" variant="ghost" onClick={() => setRevoking(key)}>
                    Revoke
                  </Button>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState message="No API keys yet." />
        )}
      </Card>
      <Card>
        <CardHeader title="Using the API" description="Send the key as a bearer token. Responses are JSON in a { data } envelope." />
        <pre className={styles.code}>
          {`curl ${origin}/api/v1/clients \\\n  -H "Authorization: Bearer sf_live_…"\n\ncurl ${origin}/api/v1/clients/<client id>/keywords \\\n  -H "Authorization: Bearer sf_live_…"`}
        </pre>
      </Card>
      <Modal isOpen={isCreating} onClose={() => setIsCreating(false)} label="Create an API key" width="sm">
        {isCreating ? <CreateApiKeyForm onClose={() => setIsCreating(false)} /> : null}
      </Modal>
      <ConfirmDialog
        isOpen={revoking !== null}
        title={`Revoke “${revoking?.name ?? ''}”?`}
        description="Anything using this key stops working at once. This can’t be undone."
        confirmLabel="Revoke"
        tone="danger"
        isBusy={revokeApiKey.isPending}
        onConfirm={revoke}
        onCancel={() => setRevoking(null)}
      />
    </>
  );
}

function CreateApiKeyForm({ onClose }: { onClose: () => void }) {
  const { session } = useWorkspace();
  const { showToast } = useToast();
  const { createApiKey } = useWorkspaceAdminMutations(session.membership.workspaceId);
  const [name, setName] = useState('');
  const [environment, setEnvironment] = useState<'live' | 'test'>('live');
  const [createdKey, setCreatedKey] = useState<string | null>(null);
  const [error, setError] = useState('');

  const create = () => {
    if (!name.trim()) return setError('Name the key after what will use it.');
    createApiKey.mutate(
      { name: name.trim(), environment },
      {
        onSuccess: ({ key }) => setCreatedKey(key),
        onError: (thrown) => setError(thrown instanceof ApiRequestError ? thrown.message : 'We couldn’t create the key.'),
      },
    );
  };

  const copy = async () => {
    if (!createdKey) return;
    try {
      await navigator.clipboard.writeText(createdKey);
      showToast('Key copied.');
    } catch {
      showToast('Copying isn’t allowed here. Select the key and copy it.');
    }
  };

  if (createdKey)
    return (
      <DialogForm
        title="Copy your key now"
        description="This is the only time it’s shown. Store it in your secrets manager."
        onSubmit={onClose}
        actions={
          <>
            <Button onClick={copy}>Copy</Button>
            <Button type="submit" variant="primary">
              Done
            </Button>
          </>
        }
      >
        <span className={styles.secret}>{createdKey}</span>
      </DialogForm>
    );

  return (
    <DialogForm
      title="Create an API key"
      onSubmit={create}
      actions={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" isBusy={createApiKey.isPending}>
            Create key
          </Button>
        </>
      }
    >
      <Field label="Name" hint="For example “Looker sync”.">
        <TextInput value={name} onChange={(event) => setName(event.target.value)} maxLength={80} autoFocus />
      </Field>
      <Field label="Kind">
        <SegmentedControl options={ENVIRONMENTS} value={environment} onChange={setEnvironment} label="Key kind" />
      </Field>
      {error ? <FormError>{error}</FormError> : null}
    </DialogForm>
  );
}
