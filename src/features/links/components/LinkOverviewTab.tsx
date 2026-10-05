'use client';

import { useState } from 'react';
import { DonutChart, TrendChart } from '@/components/charts';
import { KpiTile, KpiTileGrid } from '@/components/data/KpiTile/KpiTile';
import { Accent, Button, Card, CardHeader, CardRow, NoticeBanner, SegmentedControl, Text } from '@/components/ui';
import type { Backlink, LinkGap, linkProfileDataset } from '@/domain/datasets/linkDatasets';
import type { DatasetValue } from '@/domain/datasets/DatasetDefinition';
import { formatNumber, formatShortDate, pluralize } from '@/lib/format/formatters';
import { categoryColor, type PaletteColor } from '@/lib/ui/paletteColor';
import styles from './LinkOverviewTab.module.scss';

type LinkProfile = DatasetValue<typeof linkProfileDataset>;

const KPI_COLORS: readonly PaletteColor[] = ['chart-1', 'success', 'danger', 'chart-3'];
const RECENT_VIEWS = [
  { value: 'new', label: 'New' },
  { value: 'lost', label: 'Lost' },
] as const;

type LinkOverviewTabProps = {
  profile: LinkProfile;
  gaps: readonly LinkGap[];
  backlinks: readonly Backlink[];
  toxicDomainCount: number;
  pitchedDomains: ReadonlySet<string>;
  canEdit: boolean;
  onPitch: (gap: LinkGap) => void;
  onReviewSpam: () => void;
};

/** The link profile at a glance: headline numbers, gains vs losses, anchor mix, links worth getting and recent changes. */
export function LinkOverviewTab({ profile, gaps, backlinks, toxicDomainCount, pitchedDomains, canEdit, onPitch, onReviewSpam }: LinkOverviewTabProps) {
  const [recentView, setRecentView] = useState<'new' | 'lost'>('new');
  const recent = backlinks.filter((link) => link.status === recentView).sort((first, second) => second.firstSeen.localeCompare(first.firstSeen));
  const gainRatio = sum(profile.newLinksByMonth) / Math.max(1, sum(profile.lostLinksByMonth));
  const linkingSites = profile.kpis.find((kpi) => kpi.key === 'linkingSites')?.value;
  const topAnchor = [...profile.anchorMix].sort((first, second) => second.share - first.share)[0];

  return (
    <>
      <KpiTileGrid>
        {profile.kpis.map((kpi, index) => (
          <KpiTile
            key={kpi.key}
            label={kpi.label}
            value={kpi.value}
            format={kpi.format}
            change={kpi.change}
            changeSuffix={kpi.changeSuffix}
            note={kpi.note}
            explanation={kpi.explanation}
            trend={kpi.trend}
            color={KPI_COLORS[index % KPI_COLORS.length]}
          />
        ))}
      </KpiTileGrid>

      <CardRow>
        <Card grow={1.6} basis={420}>
          <CardHeader
            title={`New vs. lost · ${profile.months.length} months`}
            headline={
              gainRatio >= 1 ? (
                <>
                  Gaining links <Accent>{gainRatio.toFixed(1)}× faster</Accent> than you lose them.
                </>
              ) : (
                <>
                  Losing links <Accent>faster</Accent> than you gain them.
                </>
              )
            }
          />
          <TrendChart
            series={[
              { name: 'New links', color: 'success', values: profile.newLinksByMonth, filled: true },
              { name: 'Lost links', color: 'danger', values: profile.lostLinksByMonth, weight: 'thin' },
            ]}
            labels={profile.months}
            height={200}
          />
        </Card>
        <Card grow={1} basis={300}>
          <CardHeader
            title="How sites link to you"
            headline={
              topAnchor ? (
                <>
                  Mostly <Accent>{topAnchor.label.toLowerCase()}.</Accent>
                </>
              ) : undefined
            }
          />
          <DonutChart
            segments={profile.anchorMix.map((anchor, index) => ({
              label: anchor.label,
              value: anchor.share,
              color: anchor.isSpam ? 'danger' : categoryColor(index),
            }))}
            totalLabel={linkingSites === undefined ? undefined : formatNumber(linkingSites)}
            centerLabel="linking sites"
            hideValues
            size={160}
          />
        </Card>
      </CardRow>

      {gaps.length ? (
        <Card>
          <CardHeader
            title="Worth getting"
            headline={
              <>
                {pluralize(gaps.length, 'strong site')} link to competitors <Accent>but not to you.</Accent>
              </>
            }
          />
          <div className={styles.gaps}>
            {gaps.map((gap) => (
              <div key={gap.domain} className={styles.gap}>
                <div className={styles.gapHeader}>
                  <span className={styles.gapDomain}>{gap.domain}</span>
                  <Text variant="caption">Strength {gap.authority}</Text>
                </div>
                <Text variant="body">{gap.reason}</Text>
                <div className={styles.gapFooter}>
                  <Text variant="caption">Links to {pluralize(gap.competitorsLinked, 'competitor')}</Text>
                  {pitchedDomains.has(gap.domain) ? (
                    <Text variant="caption" tone="success">
                      ✓ In outreach
                    </Text>
                  ) : canEdit ? (
                    <Button size="sm" variant="primary" onClick={() => onPitch(gap)}>
                      Add to outreach
                    </Button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      {toxicDomainCount ? (
        <NoticeBanner
          tone="warning"
          lead="Spammy links —"
          action={
            <Button size="sm" onClick={onReviewSpam}>
              Review
            </Button>
          }
        >
          {pluralize(toxicDomainCount, 'low-quality site')} link to you. No measurable harm yet, but you can tell Google to ignore them.
        </NoticeBanner>
      ) : null}

      <Card padding="list" stacked={false}>
        <div className={styles.recentHeader}>
          <Text variant="label">Recent changes</Text>
          <SegmentedControl options={RECENT_VIEWS} value={recentView} onChange={setRecentView} label="Recent links" />
        </div>
        {recent.length ? (
          recent.map((link) => (
            <div key={`${link.domain}${link.sourcePath}`} className={styles.recentRow}>
              <span className={styles.recentSource}>
                <span className={styles.recentDomain}>{link.domain}</span>
                <Text variant="caption">{link.note ?? `“${link.anchor}”`}</Text>
              </span>
              <span className={styles.authority}>{link.authority}</span>
              <span className={styles.target}>{link.targetPath}</span>
              <Text variant="caption">{formatShortDate(link.firstSeen)}</Text>
            </div>
          ))
        ) : (
          <div className={styles.recentRow}>
            <Text variant="caption">No {recentView} links this month.</Text>
          </div>
        )}
      </Card>
    </>
  );
}

function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0);
}
