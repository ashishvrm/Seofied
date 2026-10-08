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
  Select,
  Switch,
  Text,
  TextInput,
  useToast,
} from '@/components/ui';
import { useAiProvidersQuery, useWorkspaceAdminMutations } from '@/data/hooks/useWorkspaceAdminQueries';
import { completeRouting, hasSavedKey, isRoutable, type AiProviderSettings } from '@/domain/ai/aiProviderSettings';
import { AI_JOBS, AI_PROVIDERS, aiProvider, BUILT_IN_PROVIDER, MODEL_NAME_PATTERN, type AiProviderKey } from '@/domain/ai/aiProviders';
import { ApiRequestError } from '@/lib/http/ApiClient';
import { useWorkspace } from '../../workspace/WorkspaceProvider';
import styles from './SettingsTabs.module.scss';

const errorMessage = (thrown: unknown, fallback: string) => (thrown instanceof ApiRequestError ? thrown.message : fallback);

/** Bring-your-own AI: save provider keys (encrypted on the server) and choose which provider does each job. Admins only. */
export function AiProvidersTab() {
  const { session } = useWorkspace();
  const { workspaceId } = session.membership;
  const { showToast } = useToast();
  const query = useAiProvidersQuery(workspaceId);
  const { routeJob, saveAiProvider } = useWorkspaceAdminMutations(workspaceId);
  const [editing, setEditing] = useState<AiProviderKey | null>(null);
  const [removing, setRemoving] = useState<AiProviderKey | null>(null);

  if (query.isError) return <EmptyState tone="error" message="We couldn’t load the AI provider settings." />;
  const settings = query.data?.settings ?? [];
  const settingsFor = (provider: AiProviderKey) => settings.find((candidate) => candidate.provider === provider);
  const routing = completeRouting(query.data?.routing ?? []);
  const routableOptions = AI_PROVIDERS.filter((provider) => provider.selfServe && isRoutable(provider.key, settingsFor(provider.key))).map((provider) => ({
    value: provider.key,
    label: provider.label,
  }));

  const toggle = (provider: AiProviderKey, enabled: boolean) =>
    saveAiProvider.mutate(
      { provider, enabled },
      {
        onSuccess: () =>
          showToast(enabled ? `${aiProvider(provider).label} is on.` : `${aiProvider(provider).label} is off. Its jobs went back to Seofied AI.`),
        onError: (thrown) => showToast(errorMessage(thrown, 'We couldn’t save that.')),
      },
    );

  const removeKey = () => {
    if (!removing) return;
    saveAiProvider.mutate(
      { provider: removing, apiKey: null },
      {
        onSuccess: () => showToast('Key removed. Its jobs went back to Seofied AI.'),
        onError: (thrown) => showToast(errorMessage(thrown, 'We couldn’t remove the key.')),
        onSettled: () => setRemoving(null),
      },
    );
  };

  return (
    <>
      <Card>
        <CardHeader title="Which AI does each job" description="Only Seofied AI and providers that are on with a saved key can be chosen." />
        <ul className={styles.list}>
          {routing.map((route) => {
            const job = AI_JOBS.find((candidate) => candidate.key === route.job)!;
            return (
              <li key={route.job} className={styles.row}>
                <span className={styles.rowText}>
                  <span className={styles.rowTitle}>{job.label}</span>
                  <Text variant="meta">{job.description}</Text>
                </span>
                <Select
                  size="sm"
                  className={styles.rowSelect}
                  options={routableOptions}
                  value={route.provider}
                  aria-label={`Provider for ${job.label}`}
                  onChange={(provider) =>
                    routeJob.mutate(
                      { job: route.job, provider },
                      {
                        onSuccess: () => showToast(`${job.label} now uses ${aiProvider(provider).label}.`),
                        onError: () => showToast('We couldn’t change that.'),
                      },
                    )
                  }
                />
              </li>
            );
          })}
        </ul>
      </Card>

      <Card>
        <CardHeader title="Providers" description="Keys are encrypted before they’re stored and are never shown again; only their last 4 characters are." />
        <ul className={styles.list}>
          {AI_PROVIDERS.filter((provider) => provider.key !== BUILT_IN_PROVIDER).map((provider) => {
            const saved = settingsFor(provider.key);
            const hasKey = hasSavedKey(saved);
            return (
              <li key={provider.key} className={styles.row}>
                <span className={styles.rowText}>
                  <span className={styles.rowTitle}>
                    {provider.label}
                    {hasKey ? <Badge color="chart-3">Key …{saved?.keyHint}</Badge> : null}
                  </span>
                  <Text variant="meta">
                    {provider.description}
                    {hasKey ? ` Model: ${saved?.model || `${provider.defaultModel} (default)`}.` : ''}
                  </Text>
                </span>
                <div className={styles.rowActions}>
                  {!provider.selfServe ? (
                    <Text variant="meta">Set up with Seofied’s team</Text>
                  ) : (
                    <>
                      {hasKey ? (
                        <Switch checked={Boolean(saved?.enabled)} onChange={(enabled) => toggle(provider.key, enabled)} ariaLabel={`Use ${provider.label}`} />
                      ) : null}
                      <Button size="sm" onClick={() => setEditing(provider.key)}>
                        {hasKey ? 'Edit' : 'Add key'}
                      </Button>
                      {hasKey ? (
                        <Button size="sm" variant="ghost" onClick={() => setRemoving(provider.key)}>
                          Remove key
                        </Button>
                      ) : null}
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </Card>

      <Modal isOpen={editing !== null} onClose={() => setEditing(null)} label="AI provider key" width="sm">
        {editing ? <ProviderKeyForm key={editing} provider={editing} saved={settingsFor(editing)} onClose={() => setEditing(null)} /> : null}
      </Modal>
      <ConfirmDialog
        isOpen={removing !== null}
        title={`Remove the ${removing ? aiProvider(removing).label : ''} key?`}
        description="The key is deleted and any jobs using this provider go back to Seofied AI."
        confirmLabel="Remove key"
        tone="danger"
        isBusy={saveAiProvider.isPending}
        onConfirm={removeKey}
        onCancel={() => setRemoving(null)}
      />
    </>
  );
}

function ProviderKeyForm({ provider, saved, onClose }: { provider: AiProviderKey; saved: AiProviderSettings | undefined; onClose: () => void }) {
  const { session } = useWorkspace();
  const { showToast } = useToast();
  const { saveAiProvider, testAiProvider } = useWorkspaceAdminMutations(session.membership.workspaceId);
  const definition = aiProvider(provider);
  const hasKey = hasSavedKey(saved);
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState(saved?.model ?? '');
  const [error, setError] = useState('');
  const [testResult, setTestResult] = useState('');

  /** The first problem with what's entered, or null when it can be tested and saved. */
  const problem = (): string | null => {
    if (!hasKey && apiKey.trim().length < 8) return 'Paste the key from your provider account.';
    if (!MODEL_NAME_PATTERN.test(model.trim())) return 'Use the model’s id, without spaces.';
    return null;
  };

  const isValid = (): boolean => {
    const found = problem();
    setError(found ?? '');
    return found === null;
  };

  const test = () => {
    if (!isValid()) return;
    setTestResult('');
    testAiProvider.mutate(
      { provider, apiKey: apiKey.trim() || undefined, model: model.trim() || undefined },
      {
        onSuccess: (result) => setTestResult(`It works: ${result.model} answered in ${(result.durationMs / 1000).toFixed(1)}s.`),
        onError: (thrown) => setError(errorMessage(thrown, 'The test didn’t get an answer.')),
      },
    );
  };

  const save = () => {
    if (!isValid()) return;
    saveAiProvider.mutate(
      { provider, model: model.trim(), ...(apiKey.trim() ? { apiKey: apiKey.trim(), enabled: true } : {}) },
      {
        onSuccess: () => {
          showToast(`${definition.label} saved.${apiKey.trim() ? ' You can now route jobs to it.' : ''}`);
          onClose();
        },
        onError: (thrown) => setError(errorMessage(thrown, 'We couldn’t save it.')),
      },
    );
  };

  return (
    <DialogForm
      title={definition.label}
      description={
        <>
          Create a key in your{' '}
          <a href={definition.keyUrl} target="_blank" rel="noreferrer noopener">
            {definition.label} account
          </a>
          . Usage is billed by {definition.label} to that account.
        </>
      }
      onSubmit={save}
      actions={
        <>
          <Button onClick={test} isBusy={testAiProvider.isPending}>
            Test
          </Button>
          <Button type="submit" variant="primary" isBusy={saveAiProvider.isPending}>
            Save
          </Button>
        </>
      }
    >
      <Field label={hasKey ? `New key (leave empty to keep …${saved?.keyHint})` : 'API key'}>
        <TextInput
          type="password"
          value={apiKey}
          onChange={(event) => setApiKey(event.target.value)}
          placeholder={definition.keyPlaceholder}
          autoComplete="off"
        />
      </Field>
      <Field label="Model" hint={`Leave empty for ${definition.defaultModel}.`}>
        <TextInput value={model} onChange={(event) => setModel(event.target.value)} placeholder={definition.defaultModel} maxLength={80} />
      </Field>
      {testResult ? <Text tone="success">{testResult}</Text> : null}
      {error ? <FormError>{error}</FormError> : null}
    </DialogForm>
  );
}
