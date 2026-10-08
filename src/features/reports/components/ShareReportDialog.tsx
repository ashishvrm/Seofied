'use client';

import { useState } from 'react';
import { Accent, Badge, Button, DialogForm, Field, FilterChips, FormError, Modal, Text, TextInput, useToast } from '@/components/ui';
import { isShareActive, type Report, type ReportShare } from '@/domain/reports/report';
import { formatShortDate } from '@/lib/format/formatters';
import { clientLogger } from '@/lib/logging/ClientLogger';
import type { ReportActions } from '../useReportActions';
import styles from './ReportDialogs.module.scss';

const EXPIRY_OPTIONS = [
  { value: '7', label: '7 days' },
  { value: '30', label: '30 days' },
  { value: '90', label: '90 days' },
  { value: 'never', label: 'Never' },
] as const;
type ExpiryChoice = (typeof EXPIRY_OPTIONS)[number]['value'];
const MIN_PASSWORD_LENGTH = 8;

type ShareReportDialogProps = { report: Report | null; shares: readonly ReportShare[]; actions: ReportActions; onClose: () => void };

/** Links that let people outside the workspace read the approved report, with expiry and an optional password. */
export function ShareReportDialog({ report, onClose, ...rest }: ShareReportDialogProps) {
  return (
    <Modal isOpen={report !== null} onClose={onClose} label="Share report" width="md">
      {report ? <ShareReportForm key={report.id} report={report} onClose={onClose} {...rest} /> : null}
    </Modal>
  );
}

function ShareReportForm({ report, shares, actions, onClose }: Omit<ShareReportDialogProps, 'report'> & { report: Report }) {
  const { showToast } = useToast();
  const [expiry, setExpiry] = useState<ExpiryChoice>('30');
  const [password, setPassword] = useState('');
  const [createdUrl, setCreatedUrl] = useState<string | null>(null);
  const [error, setError] = useState('');
  const reportShares = shares.filter((share) => share.reportId === report.id);

  const create = async () => {
    if (password && password.length < MIN_PASSWORD_LENGTH) return setError(`Passwords need at least ${MIN_PASSWORD_LENGTH} characters.`);
    setError('');
    const url = await actions.createShareLink(report, { password: password || null, expiresInDays: expiry === 'never' ? null : Number(expiry) });
    if (url) {
      setCreatedUrl(url);
      setPassword('');
    }
  };

  const copy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      showToast('Link copied.');
    } catch (copyError) {
      clientLogger.warn('Copying the share link failed', { reason: copyError instanceof Error ? copyError.message : 'unknown' });
      showToast('Your browser blocked copying. Select the link and copy it by hand.');
    }
  };

  return (
    <DialogForm
      title={
        <>
          Share <Accent>{report.title}</Accent>
        </>
      }
      description="People with the link see the approved version — nothing else in your workspace."
      onSubmit={() => void create()}
      actions={
        <>
          <Button onClick={onClose}>Done</Button>
          <Button type="submit" variant="primary" isBusy={actions.isSaving.share}>
            Create link
          </Button>
        </>
      }
    >
      {createdUrl ? (
        <div className={styles.created}>
          <Text variant="label">New link — copy it now, it won’t be shown again</Text>
          <div className={styles.linkRow}>
            <code className={styles.link}>{createdUrl}</code>
            <Button size="sm" variant="primary" onClick={() => void copy(createdUrl)}>
              Copy
            </Button>
          </div>
        </div>
      ) : null}
      <Text variant="label">Link expires after</Text>
      <FilterChips label="Expiry" options={EXPIRY_OPTIONS} value={expiry} onChange={setExpiry} />
      <Field label="Password (optional)" hint="Share it separately from the link.">
        <TextInput appearance="pill" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} />
      </Field>
      <FormError>{error}</FormError>
      {reportShares.length ? (
        <ul className={styles.shares}>
          {reportShares.map((share) => (
            <li key={share.id} className={styles.share}>
              <span className={styles.shareText}>
                <span>…{share.tokenHint}</span>
                <Text variant="meta">
                  Created {formatShortDate(share.createdAt.slice(0, 10))} · {share.viewCount} views
                  {share.expiresAt ? ` · expires ${formatShortDate(share.expiresAt.slice(0, 10))}` : ''}
                  {share.hasPassword ? ' · password' : ''}
                </Text>
              </span>
              {isShareActive(share) ? (
                <Button size="sm" variant="ghost" onClick={() => actions.revokeShareLink(share.id)}>
                  Turn off
                </Button>
              ) : (
                <Badge color="muted">{share.revokedAt ? 'Off' : 'Expired'}</Badge>
              )}
            </li>
          ))}
        </ul>
      ) : null}
    </DialogForm>
  );
}
