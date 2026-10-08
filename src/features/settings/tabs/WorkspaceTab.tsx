'use client';

import { useState } from 'react';
import { Button, Card, CardHeader, Field, FormError, TextInput, useToast } from '@/components/ui';
import { useSetting } from '@/data/hooks/useSettingQueries';
import { useWorkspaceAdminMutations } from '@/data/hooks/useWorkspaceAdminQueries';
import { brandingSetting } from '@/domain/settings/workspacePreferences';
import { useWorkspace } from '../../workspace/WorkspaceProvider';
import styles from './SettingsTabs.module.scss';

/** The workspace's name and the agency name clients see on shared reports. Admins only. */
export function WorkspaceTab() {
  const { session } = useWorkspace();
  const { workspaceId } = session.membership;
  const { showToast } = useToast();
  const { rename } = useWorkspaceAdminMutations(workspaceId);
  const branding = useSetting(brandingSetting, workspaceId);
  const [name, setName] = useState(session.membership.workspaceName);
  const [agencyName, setAgencyName] = useState<string | null>(null);
  const [error, setError] = useState('');
  const shownAgencyName = agencyName ?? branding.value.agencyName;

  const saveName = (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return setError('Enter a name.');
    setError('');
    rename.mutate(name, { onSuccess: () => showToast('Workspace renamed.'), onError: () => setError('We couldn’t rename the workspace.') });
  };

  const saveBranding = (event: React.FormEvent) => {
    event.preventDefault();
    branding.save(
      { agencyName: shownAgencyName.trim() },
      { onSuccess: () => showToast('Branding saved. Shared reports use it from now on.'), onError: () => showToast('We couldn’t save the branding.') },
    );
  };

  return (
    <>
      <Card>
        <CardHeader title="Workspace" description="Everyone in the workspace sees this name." />
        <form className={styles.form} onSubmit={saveName}>
          <Field label="Workspace name">
            <TextInput value={name} onChange={(event) => setName(event.target.value)} maxLength={120} />
          </Field>
          {error ? <FormError>{error}</FormError> : null}
          <div className={styles.formActions}>
            <Button type="submit" variant="primary" isBusy={rename.isPending}>
              Save name
            </Button>
          </div>
        </form>
      </Card>
      <Card>
        <CardHeader
          title="Branding"
          description="Reports shared without white-labelling say “Prepared by” this name. White-labelled reports show no agency name at all."
        />
        <form className={styles.form} onSubmit={saveBranding}>
          <Field label="Agency name on reports" hint={`Leave empty to use “${session.membership.workspaceName}”.`}>
            <TextInput value={shownAgencyName} onChange={(event) => setAgencyName(event.target.value)} maxLength={120} disabled={branding.isLoading} />
          </Field>
          <div className={styles.formActions}>
            <Button type="submit" isBusy={branding.isSaving}>
              Save branding
            </Button>
          </div>
        </form>
      </Card>
    </>
  );
}
