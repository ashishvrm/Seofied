'use client';

import { useState } from 'react';
import { Badge, Button, Card, CardHeader, Checkbox, ConfirmDialog, Field, FilterChips, Switch, Text, TextInput } from '@/components/ui';
import {
  REPORT_COMPARISON_LABELS,
  REPORT_PERIOD_LABELS,
  REPORT_PERIODS,
  REPORT_STATUS_INFO,
  REPORT_STYLE_LABELS,
  type Report,
  type ReportComparison,
  type ReportSettings,
} from '@/domain/reports/report';
import { REPORT_WRITING_STYLES } from '@/domain/reports/reportSummary';
import { DEFAULT_WIDGETS, REPORT_WIDGET_GROUPS, REPORT_WIDGETS, reportWidgets, type ReportWidgetKey } from '@/domain/reports/reportWidgets';
import { useActiveClient } from '../../workspace/ActiveClientProvider';
import { useWorkspace } from '../../workspace/WorkspaceProvider';
import type { ReportActions } from '../useReportActions';
import { useReportData } from '../useReportData';
import styles from './ReportBuilder.module.scss';
import { ReportView } from './ReportView';

const COMPARISONS = Object.keys(REPORT_COMPARISON_LABELS) as ReportComparison[];

type ReportBuilderProps = {
  report: Report;
  canEdit: boolean;
  actions: ReportActions;
  onShare: () => void;
  onSchedule: () => void;
};

/** Settings for one report on the left, the live report on the right, and the approve/share flow on top. */
export function ReportBuilder({ report, canEdit, actions, onShare, onSchedule }: ReportBuilderProps) {
  const client = useActiveClient();
  const { session } = useWorkspace();
  const [draft, setDraft] = useState<ReportSettings>(() => draftOf(report));
  const [isWriting, setIsWriting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const isDirty = JSON.stringify(draft) !== JSON.stringify(draftOf(report));
  const liveData = useReportData(client.id, { ...report, ...draft });
  const shownData = report.snapshot && !isDirty ? report.snapshot : liveData;
  const update = (changes: Partial<ReportSettings>) => setDraft((current) => ({ ...current, ...changes }));
  const toggleWidget = (key: ReportWidgetKey, isOn: boolean) =>
    update({
      sections: isOn
        ? REPORT_WIDGETS.map((widget) => widget.key).filter((existing) => existing === key || draft.sections.includes(existing))
        : draft.sections.filter((existing) => existing !== key),
    });

  const writeSummary = async () => {
    if (!liveData) return;
    setIsWriting(true);
    await actions.writeSummary(report, liveData);
    setIsWriting(false);
  };

  return (
    <div className={styles.builder}>
      <Card className={styles.settings}>
        <CardHeader title="Settings" />
        <Field label="Report name">
          <TextInput appearance="pill" value={draft.title} onChange={(event) => update({ title: event.target.value })} disabled={!canEdit} />
        </Field>
        <Text variant="label">Period</Text>
        <FilterChips
          label="Period"
          options={REPORT_PERIODS.map((value) => ({ value, label: REPORT_PERIOD_LABELS[value] }))}
          value={draft.period}
          onChange={(period) => update({ period })}
        />
        {draft.period === 'custom' ? (
          <div className={styles.dates}>
            <TextInput
              appearance="pill"
              type="date"
              value={draft.periodStart ?? ''}
              onChange={(event) => update({ periodStart: event.target.value || null })}
              aria-label="From"
            />
            <TextInput
              appearance="pill"
              type="date"
              value={draft.periodEnd ?? ''}
              onChange={(event) => update({ periodEnd: event.target.value || null })}
              aria-label="To"
            />
          </div>
        ) : null}
        <Text variant="label">Compare</Text>
        <FilterChips
          label="Compare"
          options={COMPARISONS.map((value) => ({ value, label: REPORT_COMPARISON_LABELS[value] }))}
          value={draft.comparison}
          onChange={(comparison) => update({ comparison })}
        />
        <Text variant="label">Writing style</Text>
        <FilterChips
          label="Writing style"
          options={REPORT_WRITING_STYLES.map((value) => ({ value, label: REPORT_STYLE_LABELS[value] }))}
          value={draft.writingStyle}
          onChange={(writingStyle) => update({ writingStyle })}
        />
        <Switch checked={draft.whiteLabel} onChange={(whiteLabel) => update({ whiteLabel })} disabled={!canEdit}>
          White-label for the client
        </Switch>
        <div className={styles.widgetsHeader}>
          <Text variant="label">
            Widgets · {draft.sections.length} of {REPORT_WIDGETS.length}
          </Text>
          <span className={styles.widgetActions}>
            <Button size="sm" variant="ghost" onClick={() => update({ sections: REPORT_WIDGETS.map((widget) => widget.key) })}>
              All on
            </Button>
            <Button size="sm" variant="ghost" onClick={() => update({ sections: [...DEFAULT_WIDGETS[draft.writingStyle]] })}>
              Reset
            </Button>
          </span>
        </div>
        {REPORT_WIDGET_GROUPS.map((group) => (
          <div key={group} className={styles.widgetGroup}>
            <Text variant="meta">{group}</Text>
            {REPORT_WIDGETS.filter((widget) => widget.group === group).map((widget) => (
              <label key={widget.key} className={styles.widget}>
                <Checkbox
                  checked={draft.sections.includes(widget.key)}
                  onChange={(isOn) => toggleWidget(widget.key, isOn)}
                  label={widget.label}
                  disabled={!canEdit}
                />
                {widget.label}
              </label>
            ))}
          </div>
        ))}
        {canEdit ? (
          <div className={styles.settingsActions}>
            <Button size="sm" variant="ghost" onClick={() => setIsDeleting(true)}>
              Delete report
            </Button>
            <Button size="sm" variant="primary" disabled={!isDirty} isBusy={actions.isSaving.settings} onClick={() => actions.saveSettings(report, draft)}>
              Save changes
            </Button>
          </div>
        ) : null}
      </Card>

      <div className={styles.preview}>
        <div className={styles.toolbar}>
          <span className={styles.status}>
            <Badge color={REPORT_STATUS_INFO[report.status].color}>{REPORT_STATUS_INFO[report.status].label}</Badge>
            <Text variant="caption">
              {isDirty ? 'Unsaved changes — previewing your edits' : report.snapshot ? 'Showing the approved version' : 'Live preview'}
            </Text>
          </span>
          <span className={styles.toolbarActions}>
            {canEdit ? (
              <Button size="sm" onClick={() => void writeSummary()} isBusy={isWriting} disabled={isDirty}>
                ✦ {report.narrative ? 'Rewrite summary' : 'Write summary'}
              </Button>
            ) : null}
            <Button size="sm" onClick={() => window.print()}>
              Download PDF
            </Button>
            {canEdit ? (
              <Button size="sm" onClick={onSchedule}>
                Schedule
              </Button>
            ) : null}
            {canEdit && report.snapshot && !isDirty ? (
              <Button size="sm" variant="primary" onClick={onShare}>
                Share link
              </Button>
            ) : null}
            {canEdit && (!report.snapshot || isDirty) ? (
              <Button
                size="sm"
                variant="primary"
                disabled={isDirty || !liveData}
                isBusy={actions.isSaving.approve}
                title={isDirty ? 'Save your changes first' : undefined}
                onClick={() => liveData && actions.approve(report, liveData)}
              >
                Approve
              </Button>
            ) : null}
          </span>
        </div>
        <div className={styles.printArea} data-print-area>
          {shownData ? (
            <ReportView title={draft.title} brand={client.name} preparedBy={draft.whiteLabel ? null : session.membership.workspaceName} data={shownData} />
          ) : null}
        </div>
      </div>

      <ConfirmDialog
        isOpen={isDeleting}
        title="Delete this report?"
        description="Its share links stop working too."
        confirmLabel="Delete report"
        tone="danger"
        onConfirm={() => {
          setIsDeleting(false);
          actions.removeReport(report);
        }}
        onCancel={() => setIsDeleting(false)}
      />
    </div>
  );
}

function draftOf(report: Report): ReportSettings {
  return {
    title: report.title,
    period: report.period,
    periodStart: report.periodStart,
    periodEnd: report.periodEnd,
    comparison: report.comparison,
    writingStyle: report.writingStyle,
    sections: reportWidgets(report.sections, report.writingStyle),
    whiteLabel: report.whiteLabel,
  };
}
