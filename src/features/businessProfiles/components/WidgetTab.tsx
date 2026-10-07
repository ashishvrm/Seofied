'use client';

import type { ReactNode } from 'react';
import { Button, Card, CardHeader, CardRow, FilterChips, Switch, Text, useToast } from '@/components/ui';
import {
  buildWidgetSnippet,
  WIDGET_MINIMUM_LABELS,
  WIDGET_MINIMUM_RATINGS,
  WIDGET_SOURCE_LABELS,
  WIDGET_SOURCES,
  WIDGET_STYLE_LABELS,
  WIDGET_STYLES,
  WIDGET_THEME_LABELS,
  WIDGET_THEMES,
  widgetReviews,
  type WidgetSettings,
} from '@/domain/businessProfiles/reviewWidget';
import type { Review } from '@/domain/businessProfiles/reviews';
import { clientLogger } from '@/lib/logging/ClientLogger';
import styles from './WidgetTab.module.scss';

type WidgetTabProps = {
  businessName: string;
  reviews: readonly Review[];
  rating: number | null;
  reviewCount: number;
  settings: WidgetSettings;
  canEdit: boolean;
  onChange: (settings: WidgetSettings) => void;
};

/** A reviews widget for the client's website: pick the look, preview it, copy the code. */
export function WidgetTab({ businessName, reviews, rating, reviewCount, settings, canEdit, onChange }: WidgetTabProps) {
  const { showToast } = useToast();
  const snippet = buildWidgetSnippet({ businessName, settings, reviews: widgetReviews(reviews, settings), rating, reviewCount });
  const update = (changes: Partial<WidgetSettings>) => {
    if (canEdit) onChange({ ...settings, ...changes });
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
      showToast('Widget code copied — paste it where the reviews should appear.');
    } catch (error) {
      clientLogger.warn('Copying the widget code failed', { reason: error instanceof Error ? error.message : 'unknown' });
      showToast('Your browser blocked copying. Select the code and copy it by hand.');
    }
  };

  return (
    <CardRow align="start">
      <Card grow={1} basis={300}>
        <CardHeader title="Widget settings" description={canEdit ? 'Saved for everyone on the team.' : undefined} />
        <Setting label="Style">
          <FilterChips
            label="Style"
            options={WIDGET_STYLES.map((value) => ({ value, label: WIDGET_STYLE_LABELS[value] }))}
            value={settings.style}
            onChange={(style) => update({ style })}
          />
        </Setting>
        <Setting label="Theme">
          <FilterChips
            label="Theme"
            options={WIDGET_THEMES.map((value) => ({ value, label: WIDGET_THEME_LABELS[value] }))}
            value={settings.theme}
            onChange={(theme) => update({ theme })}
          />
        </Setting>
        <Setting label="Show">
          <FilterChips
            label="Minimum rating"
            options={WIDGET_MINIMUM_RATINGS.map((value) => ({ value: String(value), label: WIDGET_MINIMUM_LABELS[value] }))}
            value={String(settings.minimumRating)}
            onChange={(minimum) => update({ minimumRating: Number(minimum) as WidgetSettings['minimumRating'] })}
          />
        </Setting>
        <Setting label="Sources">
          <FilterChips
            label="Sources"
            options={WIDGET_SOURCES.map((value) => ({ value, label: WIDGET_SOURCE_LABELS[value] }))}
            value={settings.sources}
            onChange={(sources) => update({ sources })}
          />
        </Setting>
        <Switch checked={settings.showSummary} onChange={(showSummary) => update({ showSummary })} disabled={!canEdit}>
          Show rating and review count
        </Switch>
      </Card>

      <Card grow={2} basis={480}>
        <CardHeader title="Live preview" />
        <iframe className={styles.preview} title="Reviews widget preview" srcDoc={`<body style="margin:0">${snippet}</body>`} sandbox="" />
        <Text variant="label">Embed code</Text>
        <pre className={styles.code}>{snippet}</pre>
        <div className={styles.footer}>
          <Text variant="caption">Works on WordPress, Webflow, Shopify or any HTML page. It’s a snapshot — copy it again after new reviews arrive.</Text>
          <Button size="sm" variant="primary" onClick={() => void copy()}>
            Copy code
          </Button>
        </div>
      </Card>
    </CardRow>
  );
}

function Setting({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.setting}>
      <Text variant="label">{label}</Text>
      {children}
    </div>
  );
}
