'use client';

import { useState } from 'react';
import { Accent, Button, DialogForm, DialogFormColumns, Field, FormError, Modal, Select, Switch, TagInput, Text, TextInput } from '@/components/ui';
import { findAuditCheck } from '@/domain/siteAudit/auditChecks';
import {
  AUDIT_SCHEDULE_LABELS,
  AUDIT_SCHEDULES,
  CRAWL_SPEEDS,
  CRAWLER_USER_AGENT_LABELS,
  CRAWLER_USER_AGENTS,
  INLINE_PAGE_LIMIT,
  PAGE_LIMIT_OPTIONS,
  siteAuditSettingsSchema,
  type SiteAuditSettings,
} from '@/domain/siteAudit/auditSettings';
import { formatNumber } from '@/lib/format/formatters';
import styles from './AuditSettingsDialog.module.scss';

type AuditSettingsDialogProps = {
  isOpen: boolean;
  settings: SiteAuditSettings;
  isNew: boolean;
  isSaving: boolean;
  canEdit: boolean;
  onSave: (settings: SiteAuditSettings) => void;
  onClose: () => void;
};

/** What the audit crawls, how hard, how often, and which checks the team has chosen to ignore. */
export function AuditSettingsDialog({ isOpen, onClose, ...rest }: AuditSettingsDialogProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} label="Site audit settings" placement="sheet" width="lg">
      {isOpen ? <AuditSettingsForm onClose={onClose} {...rest} /> : null}
    </Modal>
  );
}

function AuditSettingsForm({ settings, isNew, isSaving, canEdit, onSave, onClose }: Omit<AuditSettingsDialogProps, 'isOpen'>) {
  const [draft, setDraft] = useState<SiteAuditSettings>(settings);
  const [error, setError] = useState('');
  const change = <TKey extends keyof SiteAuditSettings>(key: TKey, value: SiteAuditSettings[TKey]) => setDraft((current) => ({ ...current, [key]: value }));

  const submit = () => {
    const parsed = siteAuditSettingsSchema.safeParse(draft);
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? 'Check the settings and try again.');
    setError('');
    onSave(parsed.data);
  };

  const speed = CRAWL_SPEEDS.find((option) => option.delayMs === draft.crawlDelayMs)?.delayMs ?? draft.crawlDelayMs;

  return (
    <DialogForm
      title={
        <>
          Site audit <Accent>settings</Accent>
        </>
      }
      description="Changes apply from the next audit. Crawls are polite: they follow robots.txt and pause between pages."
      onSubmit={submit}
      actions={
        <>
          <Button onClick={onClose}>Cancel</Button>
          {canEdit ? (
            <Button type="submit" variant="primary" isBusy={isSaving}>
              {isNew ? 'Save and continue' : 'Save settings'}
            </Button>
          ) : null}
        </>
      }
    >
      <fieldset className={styles.group} disabled={!canEdit}>
        <legend className={styles.legend}>What to crawl</legend>
        <Field label="Start address" hint="Usually the homepage. Links are followed on this domain.">
          <TextInput value={draft.startUrl} onChange={(event) => change('startUrl', event.target.value)} placeholder="https://example.com/" inputMode="url" />
        </Field>
        <DialogFormColumns>
          <Field
            label="Page limit"
            hint={draft.maxPages > INLINE_PAGE_LIMIT ? `Over ${formatNumber(INLINE_PAGE_LIMIT)} pages needs the worker service (see README).` : undefined}
          >
            <Select
              options={PAGE_LIMIT_OPTIONS.map((limit) => ({ value: String(limit), label: `${formatNumber(limit)} pages` }))}
              value={String(draft.maxPages)}
              onChange={(value) => change('maxPages', Number(value))}
            />
          </Field>
          <Field label="Click depth" hint="How many clicks from the start page to follow.">
            <TextInput type="number" min={1} max={50} value={draft.maxDepth} onChange={(event) => change('maxDepth', Number(event.target.value))} />
          </Field>
        </DialogFormColumns>
        <Switch checked={draft.includeSubdomains} onChange={(checked) => change('includeSubdomains', checked)}>
          Include subdomains (blog.example.com, shop.example.com)
        </Switch>
        <Field isGroup label="Only crawl URLs containing" hint="Leave empty for the whole site. * matches anything. Press Enter after each.">
          <TagInput
            label="Only crawl URLs containing"
            values={draft.includePatterns}
            onChange={(values) => change('includePatterns', values)}
            placeholder="/blog/ or /products/*"
            max={50}
          />
        </Field>
        <Field isGroup label="Skip URLs containing" hint="Filters, carts, search results and other pages that shouldn’t be audited.">
          <TagInput
            label="Skip URLs containing"
            values={draft.excludePatterns}
            onChange={(values) => change('excludePatterns', values)}
            placeholder="?sort= or /cart"
            max={50}
          />
        </Field>
      </fieldset>

      <fieldset className={styles.group} disabled={!canEdit}>
        <legend className={styles.legend}>How to crawl</legend>
        <DialogFormColumns>
          <Field label="Crawl as">
            <Select
              options={CRAWLER_USER_AGENTS.map((value) => ({ value, label: CRAWLER_USER_AGENT_LABELS[value] }))}
              value={draft.userAgent}
              onChange={(value) => change('userAgent', value)}
            />
          </Field>
          <Field label="Speed">
            <Select
              options={CRAWL_SPEEDS.map((option) => ({ value: String(option.delayMs), label: option.label }))}
              value={String(speed)}
              onChange={(value) => change('crawlDelayMs', Number(value))}
            />
          </Field>
        </DialogFormColumns>
        <Switch checked={draft.respectRobots} onChange={(checked) => change('respectRobots', checked)}>
          Follow robots.txt rules
        </Switch>
        <Switch checked={draft.checkExternalLinks} onChange={(checked) => change('checkExternalLinks', checked)}>
          Check links to other sites
        </Switch>
        <Switch checked={draft.renderJavascript} onChange={(checked) => change('renderJavascript', checked)}>
          Render JavaScript, as Google does
        </Switch>
        <Text variant="caption">
          For sites built with React, Vue or similar: finds content and links that only appear after scripts run. Slower, and runs on the worker service.
        </Text>
      </fieldset>

      <fieldset className={styles.group} disabled={!canEdit}>
        <legend className={styles.legend}>When to run</legend>
        <Field label="Schedule" hint="Scheduled audits need the background job set up when the app is deployed (see README).">
          <Select
            options={AUDIT_SCHEDULES.map((value) => ({ value, label: AUDIT_SCHEDULE_LABELS[value] }))}
            value={draft.schedule}
            onChange={(value) => change('schedule', value)}
          />
        </Field>
      </fieldset>

      {draft.ignoredChecks.length ? (
        <fieldset className={styles.group} disabled={!canEdit}>
          <legend className={styles.legend}>Ignored checks</legend>
          <Text variant="caption">These don’t appear in results or count against the score.</Text>
          <ul className={styles.ignored}>
            {draft.ignoredChecks.map((key) => (
              <li key={key} className={styles.ignoredCheck}>
                <span>{findAuditCheck(key)?.title ?? key}</span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    change(
                      'ignoredChecks',
                      draft.ignoredChecks.filter((ignored) => ignored !== key),
                    )
                  }
                >
                  Check again
                </Button>
              </li>
            ))}
          </ul>
        </fieldset>
      ) : null}
      <FormError>{error}</FormError>
    </DialogForm>
  );
}
