'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Accent, Button, Cluster, Field, FormError, TextInput } from '@/components/ui';
import { useClientsQuery, useSessionQuery } from '@/data/hooks/useSessionQueries';
import { queryKeys } from '@/data/queryKeys';
import { routes } from '@/domain/navigation/routes';
import { roleLabel } from '@/domain/workspace/workspaceRole';
import { AuthFlowError } from '../AuthService';
import { measurePasswordStrength } from '../passwordStrength';
import { useAuthService } from '../useAuthService';
import { AuthCard } from './AuthCard';
import styles from './AcceptInviteForm.module.scss';
import { PasswordStrengthMeter } from './PasswordStrengthMeter';

/** Where invite and password-reset links land: choose a name and password, then join. */
export function AcceptInviteForm() {
  const auth = useAuthService();
  const router = useRouter();
  const queryClient = useQueryClient();
  const session = useSessionQuery();
  const membership = session.data?.membership;
  const clients = useClientsQuery(membership?.workspaceId);
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!measurePasswordStrength(password).isAcceptable) return setError('Choose a password with at least 8 characters.');
    setIsBusy(true);
    setError('');
    try {
      await auth.completeAccount(password, (fullName || session.data?.user.fullName || '').trim());
      await queryClient.invalidateQueries({ queryKey: queryKeys.session() });
      router.replace(routes.portfolio());
    } catch (thrown) {
      setError(thrown instanceof AuthFlowError ? thrown.message : 'We couldn’t save your password. Please try again.');
    } finally {
      setIsBusy(false);
    }
  };

  const accessChips = membership?.clientScope === 'all' ? ['All clients'] : (clients.data ?? []).map((client) => client.name);

  return (
    <AuthCard
      eyebrow="Invitation"
      width="wide"
      headerAction={
        <Button variant="ghost" onClick={() => router.push(routes.signIn())}>
          I already have an account
        </Button>
      }
      title={
        <>
          You’re invited to <Accent>{membership?.workspaceName ?? 'Seofied'}</Accent>
        </>
      }
      footer="Your role and client access were set by your workspace admin. Ask an admin if they need to change."
    >
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {membership ? (
          <Cluster gap="sm">
            <span className={styles.chip}>{roleLabel(membership.role)}</span>
            {accessChips.map((name) => (
              <span key={name} className={styles.chip}>
                {name}
              </span>
            ))}
          </Cluster>
        ) : null}
        <Field label="Your name">
          <TextInput
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            placeholder={session.data?.user.fullName || 'Your full name'}
            autoComplete="name"
          />
        </Field>
        <Field label="Choose a password">
          <TextInput
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="12+ characters recommended"
            autoComplete="new-password"
          />
        </Field>
        <PasswordStrengthMeter password={password} />
        <FormError>{error}</FormError>
        <Button type="submit" variant="primary" size="xl" fullWidth trailing="→" isBusy={isBusy}>
          Join workspace
        </Button>
      </form>
    </AuthCard>
  );
}
