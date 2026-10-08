'use client';

import { useQuery } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Accent, BrandMark, Button, Card, FormError, LoadingState, Text, TextInput } from '@/components/ui';
import { sharedReportSchema, type SharedReport } from '@/domain/reports/reportData';
import { formatShortDate } from '@/lib/format/formatters';
import { clientLogger } from '@/lib/logging/ClientLogger';
import { getBrowserSupabase } from '@/lib/supabase/browserSupabase';
import { ReportView } from './components/ReportView';
import styles from './SharedReportPage.module.scss';

/** Asks the database for the shared report; the password is only sent once the visitor submits it. */
async function fetchSharedReport(token: string, password: string | null): Promise<SharedReport> {
  const { data, error } = await getBrowserSupabase().rpc('shared_report', { p_token: token, ...(password ? { p_password: password } : {}) });
  const parsed = sharedReportSchema.safeParse(data);
  if (error || !parsed.success) {
    clientLogger.warn('A shared report could not be loaded', { reason: error?.message ?? 'unexpected response' });
    throw new Error('Shared report unavailable');
  }
  return parsed.data;
}

/** A report shared by link: anyone with the link (and password, if set) reads the approved version. */
export function SharedReportPage({ token }: { token: string }) {
  const [password, setPassword] = useState('');
  const [submittedPassword, setSubmittedPassword] = useState<string | null>(null);
  const query = useQuery({
    queryKey: ['sharedReport', token, submittedPassword],
    queryFn: () => fetchSharedReport(token, submittedPassword),
    retry: false,
    staleTime: Infinity,
  });

  const submitPassword = (event: FormEvent) => {
    event.preventDefault();
    setSubmittedPassword(password);
  };

  if (query.isPending) return <LoadingState fullScreen message="Opening the report…" />;
  if (query.isError || query.data.status === 'unavailable') {
    return <Notice title="This report isn’t available" detail="The link may have expired or been turned off. Ask whoever shared it for a new one." />;
  }
  const result = query.data;
  if (result.status !== 'ok') {
    return (
      <main className={styles.page}>
        <Card className={styles.gate}>
          <BrandMark />
          <h1 className={styles.gateTitle}>
            This report is <Accent>protected</Accent>
          </h1>
          <form className={styles.gateForm} onSubmit={submitPassword}>
            <TextInput
              appearance="pill"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-label="Password"
              placeholder="Password"
            />
            <Button type="submit" variant="primary" isBusy={query.isFetching} disabled={!password}>
              Open report
            </Button>
          </form>
          <FormError>{result.status === 'wrong_password' ? 'That password isn’t right.' : ''}</FormError>
        </Card>
      </main>
    );
  }

  const report = result;
  return (
    <main className={styles.page}>
      <div className={styles.report} data-print-area>
        <ReportView title={report.title} brand={report.clientName} preparedBy={report.preparedBy} data={report.snapshot} />
      </div>
      <Text variant="caption">
        {report.approvedAt ? `Approved ${formatShortDate(report.approvedAt.slice(0, 10))} · ` : ''}
        <button type="button" className={styles.print} onClick={() => window.print()}>
          Save as PDF
        </button>
      </Text>
    </main>
  );
}

function Notice({ title, detail }: { title: string; detail: string }) {
  return (
    <main className={styles.page}>
      <Card className={styles.gate}>
        <BrandMark />
        <h1 className={styles.gateTitle}>{title}</h1>
        <Text variant="caption">{detail}</Text>
      </Card>
    </main>
  );
}
