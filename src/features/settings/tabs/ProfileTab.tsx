'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Button, Card, CardHeader, ConfirmDialog, DialogForm, EmptyState, Field, FormError, Modal, Text, TextInput, useToast } from '@/components/ui';
import { useUpdateProfile } from '@/data/hooks/useSessionQueries';
import { formatShortDate } from '@/lib/format/formatters';
import { AuthFlowError } from '../../auth/AuthService';
import { useAuthService } from '../../auth/useAuthService';
import { useWorkspace } from '../../workspace/WorkspaceProvider';
import styles from './SettingsTabs.module.scss';

const MIN_PASSWORD_LENGTH = 8;
const AUTHENTICATORS_KEY = ['auth', 'authenticators'] as const;

/** The person's name, password and two-step sign-in. */
export function ProfileTab() {
  return (
    <>
      <ProfileCard />
      <PasswordCard />
      <TwoStepCard />
    </>
  );
}

function ProfileCard() {
  const { session } = useWorkspace();
  const { showToast } = useToast();
  const updateProfile = useUpdateProfile(session.user.userId);
  const [fullName, setFullName] = useState(session.user.fullName);
  const [jobTitle, setJobTitle] = useState(session.user.jobTitle);
  const [error, setError] = useState('');

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    if (!fullName.trim()) return setError('Enter your name.');
    setError('');
    updateProfile.mutate(
      { fullName, jobTitle },
      { onSuccess: () => showToast('Profile saved.'), onError: () => setError('We couldn’t save your profile. Please try again.') },
    );
  };

  return (
    <Card>
      <CardHeader title="Profile" description="Shown to your team, in the audit log and on work you approve." />
      <form className={styles.form} onSubmit={save}>
        <Field label="Name">
          <TextInput value={fullName} onChange={(event) => setFullName(event.target.value)} maxLength={120} autoComplete="name" />
        </Field>
        <Field label="Job title">
          <TextInput value={jobTitle} onChange={(event) => setJobTitle(event.target.value)} maxLength={120} autoComplete="organization-title" />
        </Field>
        <Field label="Email" hint="Your sign-in email. Ask a workspace admin to change it.">
          <TextInput value={session.user.email} readOnly />
        </Field>
        {error ? <FormError>{error}</FormError> : null}
        <div className={styles.formActions}>
          <Button type="submit" variant="primary" isBusy={updateProfile.isPending}>
            Save profile
          </Button>
        </div>
      </form>
    </Card>
  );
}

function PasswordCard() {
  const authService = useAuthService();
  const { showToast } = useToast();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (password.length < MIN_PASSWORD_LENGTH) return setError(`Use at least ${MIN_PASSWORD_LENGTH} characters.`);
    if (password !== confirmation) return setError('The two passwords don’t match.');
    setError('');
    setIsSaving(true);
    try {
      await authService.changePassword(password);
      setPassword('');
      setConfirmation('');
      showToast('Password changed.');
    } catch (thrown) {
      setError(thrown instanceof AuthFlowError ? thrown.message : 'We couldn’t change your password. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader title="Password" description="Signed in with Google or Microsoft? You can still set a password here." />
      <form className={styles.form} onSubmit={save}>
        <Field label="New password">
          <TextInput type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" />
        </Field>
        <Field label="Repeat it">
          <TextInput type="password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} autoComplete="new-password" />
        </Field>
        {error ? <FormError>{error}</FormError> : null}
        <div className={styles.formActions}>
          <Button type="submit" isBusy={isSaving}>
            Change password
          </Button>
        </div>
      </form>
    </Card>
  );
}

function TwoStepCard() {
  const authService = useAuthService();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const authenticators = useQuery({ queryKey: AUTHENTICATORS_KEY, queryFn: () => authService.listAuthenticators() });
  const [isAdding, setIsAdding] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [isRemoving, setIsRemoving] = useState(false);
  const refresh = () => queryClient.invalidateQueries({ queryKey: AUTHENTICATORS_KEY });

  const remove = async () => {
    if (!removingId) return;
    setIsRemoving(true);
    try {
      await authService.removeAuthenticator(removingId);
      showToast('Authenticator removed. Sign-in now needs only your password.');
      await refresh();
    } catch (thrown) {
      showToast(thrown instanceof AuthFlowError ? thrown.message : 'We couldn’t remove it. Please try again.');
    } finally {
      setIsRemoving(false);
      setRemovingId(null);
    }
  };

  const factors = authenticators.data ?? [];
  return (
    <Card>
      <CardHeader
        title="Two-step sign-in"
        description="After your password, sign-in asks for a code from an authenticator app (1Password, Google Authenticator, Authy…)."
        action={
          <Button size="sm" onClick={() => setIsAdding(true)}>
            {factors.length ? 'Add another app' : 'Turn on'}
          </Button>
        }
      />
      {authenticators.isError ? (
        <EmptyState tone="error" message="We couldn’t load your authenticator apps." />
      ) : factors.length ? (
        <ul className={styles.list}>
          {factors.map((factor) => (
            <li key={factor.id} className={styles.row}>
              <span className={styles.rowText}>
                <span className={styles.rowTitle}>{factor.name}</span>
                <Text variant="meta">Added {formatShortDate(factor.createdAt)}</Text>
              </span>
              <Button size="sm" variant="ghost" onClick={() => setRemovingId(factor.id)}>
                Remove
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <Text tone="muted">Off. Turn it on so a leaked password alone can’t open your clients’ data.</Text>
      )}
      <Modal isOpen={isAdding} onClose={() => setIsAdding(false)} label="Add an authenticator app" width="sm">
        {isAdding ? (
          <AddAuthenticatorForm
            onDone={() => {
              setIsAdding(false);
              void refresh();
            }}
          />
        ) : null}
      </Modal>
      <ConfirmDialog
        isOpen={removingId !== null}
        title="Remove this authenticator?"
        description={
          factors.length === 1 ? 'Two-step sign-in turns off: your password alone will open your account.' : 'You can still sign in with your other app.'
        }
        confirmLabel="Remove"
        tone="danger"
        isBusy={isRemoving}
        onConfirm={remove}
        onCancel={() => setRemovingId(null)}
      />
    </Card>
  );
}

function AddAuthenticatorForm({ onDone }: { onDone: () => void }) {
  const authService = useAuthService();
  const { showToast } = useToast();
  // Starting the setup is fetched like data so it runs once per opening (and survives React's
  // development double-mount); it is never cached between openings.
  const enrollment = useQuery({ queryKey: ['auth', 'enroll'], queryFn: () => authService.enrollAuthenticator(), gcTime: 0, staleTime: Infinity, retry: false });
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const verify = async () => {
    if (!enrollment.data) return;
    if (!/^\d{6}$/.test(code.trim())) return setError('Enter the 6-digit code from the app.');
    setIsVerifying(true);
    try {
      await authService.confirmAuthenticator(enrollment.data.factorId, code.trim());
      showToast('Two-step sign-in is on.');
      onDone();
    } catch (thrown) {
      setError(thrown instanceof AuthFlowError ? thrown.message : 'That code didn’t work.');
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <DialogForm
      title="Add an authenticator app"
      description="Scan the code with the app (or type the setup key), then enter the 6-digit code it shows."
      onSubmit={verify}
      actions={
        <>
          <Button onClick={onDone}>Cancel</Button>
          <Button type="submit" variant="primary" isBusy={isVerifying} disabled={!enrollment.data}>
            Turn on
          </Button>
        </>
      }
    >
      {enrollment.isError ? (
        <FormError>{enrollment.error instanceof AuthFlowError ? enrollment.error.message : 'We couldn’t start the setup. Please try again.'}</FormError>
      ) : enrollment.data ? (
        <>
          {/* The QR code is an SVG data URI generated by Supabase Auth for this setup only. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={styles.qrCode} src={enrollment.data.qrCode} alt="QR code for your authenticator app" />
          <Field label="Setup key">
            <span className={styles.secret}>{enrollment.data.secret}</span>
          </Field>
          <Field label="Code from the app">
            <TextInput
              value={code}
              onChange={(event) => setCode(event.target.value)}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              autoFocus
            />
          </Field>
          {error ? <FormError>{error}</FormError> : null}
        </>
      ) : (
        <Text tone="muted">Preparing a code…</Text>
      )}
    </DialogForm>
  );
}
