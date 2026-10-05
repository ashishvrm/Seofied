'use client';

import { DonutChart, RadarChart, TrendChart } from '@/components/charts';
import { Accent, AiInsight, Badge, Button, Card, CardHeader, CardRow, DataTable, ProgressBar, ScoreRing, Text, type DataTableColumn } from '@/components/ui';
import type { DatasetValue } from '@/domain/datasets/DatasetDefinition';
import type { aiReadinessDataset, CrawlerAccess, ReadinessPage } from '@/domain/datasets/aiAnswerDatasets';
import { pluralize } from '@/lib/format/formatters';
import { categoryColor, type PaletteColor } from '@/lib/ui/paletteColor';
import { SERIES_COLORS } from '../aiAnswerColors';
import styles from './ReadinessTab.module.scss';

type Readiness = DatasetValue<typeof aiReadinessDataset>;
type Crawler = Readiness['crawlers'][number];

const ACCESS_INFO: Record<CrawlerAccess, { label: string; color: PaletteColor }> = {
  allowed: { label: 'Allowed', color: 'success' },
  partial: { label: 'Partial', color: 'chart-4' },
  blocked: { label: 'Blocked', color: 'danger' },
};

export type ReadinessActions = {
  canEdit: boolean;
  requestedCrawlerFixes: readonly string[];
  llmsTxtGeneratedAt: string | null;
  onAllowCrawler: (crawler: Crawler) => void;
  onGenerateLlmsTxt: () => void;
  onFixPage: (page: ReadinessPage) => void;
};

/** Answer-engine optimization: the score, what drives it, crawler access, llms.txt, markup and page-by-page fixes. */
export function ReadinessTab({ readiness, actions }: { readiness: Readiness; actions: ReadinessActions }) {
  const blocked = readiness.crawlers.filter((crawler) => crawler.access !== 'allowed' && !actions.requestedCrawlerFixes.includes(crawler.name));
  const hasLlmsTxt = readiness.hasLlmsTxt || actions.llmsTxtGeneratedAt !== null;

  const pageColumns: DataTableColumn<ReadinessPage>[] = [
    { key: 'page', header: 'Page', width: 'minmax(180px, 1.6fr)', render: (page) => <span className={styles.path}>{page.path}</span> },
    {
      key: 'score',
      header: 'AEO score',
      width: '120px',
      render: (page) => (
        <span className={styles.score}>
          <ProgressBar value={page.score} thickness="thin" color={page.score >= 70 ? 'success' : page.score >= 40 ? 'chart-4' : 'danger'} />
          <span>{page.score}</span>
        </span>
      ),
    },
    {
      key: 'answer',
      header: 'Direct answer',
      width: '90px',
      render: (page) => <Badge color={page.hasDirectAnswer ? 'success' : 'chart-5'}>{page.hasDirectAnswer ? 'Yes' : 'No'}</Badge>,
    },
    { key: 'markup', header: 'Markup', width: '140px', render: (page) => <Text variant="caption">{page.markup}</Text> },
    { key: 'sources', header: 'Sources', width: '60px', align: 'end', render: (page) => page.sources },
    { key: 'updated', header: 'Updated', width: '80px', render: (page) => <Text variant="caption">{page.updated}</Text> },
    { key: 'fix', header: 'Best fix', width: 'minmax(180px, 1.4fr)', render: (page) => <span className={styles.fix}>{page.bestFix}</span> },
    ...(actions.canEdit
      ? [
          {
            key: 'action',
            header: '',
            label: 'Fix',
            width: '60px',
            align: 'end' as const,
            render: (page: ReadinessPage) => (
              <Button size="sm" onClick={() => actions.onFixPage(page)}>
                Fix
              </Button>
            ),
          },
        ]
      : []),
  ];

  return (
    <>
      <CardRow>
        <Card grow={1} basis={340}>
          <Text variant="label">AEO readiness</Text>
          <div className={styles.scoreRow}>
            <ScoreRing score={readiness.score} color="chart-1" label="AEO readiness" />
            <span className={styles.headline}>{readiness.headline}</span>
          </div>
          <AiInsight>
            {readiness.explanation} {readiness.leaderDomain} scores {readiness.leaderScore}.
          </AiInsight>
        </Card>
        <Card grow={1.2} basis={380}>
          <CardHeader title="What drives the score" />
          <RadarChart
            axes={readiness.drivers.axes}
            series={readiness.drivers.series.map((series, index) => ({ name: series.name, color: SERIES_COLORS[index], values: series.values }))}
            size={300}
          />
        </Card>
      </CardRow>

      <CardRow align="start">
        <Card grow={1.4} basis={420}>
          <CardHeader
            title="Can AI crawlers read your site?"
            headline={blocked.length ? `${pluralize(blocked.length, 'AI crawler')} can’t fully read your site.` : 'Every major AI crawler can read your site.'}
          />
          <ul className={styles.crawlers}>
            {readiness.crawlers.map((crawler) => {
              const isRequested = actions.requestedCrawlerFixes.includes(crawler.name);
              return (
                <li key={crawler.name} className={styles.crawler}>
                  <span className={styles.crawlerName}>{crawler.name}</span>
                  <Text variant="caption">{crawler.purpose}</Text>
                  <Badge color={ACCESS_INFO[crawler.access].color}>{ACCESS_INFO[crawler.access].label}</Badge>
                  {crawler.access === 'allowed' ? (
                    <span />
                  ) : isRequested ? (
                    <Text variant="caption">Fix requested</Text>
                  ) : actions.canEdit ? (
                    <Button size="sm" onClick={() => actions.onAllowCrawler(crawler)}>
                      Allow
                    </Button>
                  ) : (
                    <span />
                  )}
                </li>
              );
            })}
          </ul>
          <div className={styles.llms}>
            <span className={styles.llmsText}>
              {hasLlmsTxt ? '✓ llms.txt ready — AI tools get a clean map of your key pages' : 'No llms.txt — AI tools have to guess which pages matter'}
            </span>
            {actions.canEdit ? (
              <Button size="sm" variant={hasLlmsTxt ? 'secondary' : 'primary'} onClick={actions.onGenerateLlmsTxt}>
                {hasLlmsTxt ? 'Download again' : 'Generate llms.txt'}
              </Button>
            ) : null}
          </div>
        </Card>
        <Card grow={1} basis={300}>
          <CardHeader title="Structured data coverage" headline={readiness.markupCoverage.headline} />
          <DonutChart
            segments={readiness.markupCoverage.segments.map((segment, index) => ({
              label: segment.label,
              value: segment.pages,
              color: index === readiness.markupCoverage.segments.length - 1 ? 'border-strong' : categoryColor(index),
            }))}
            centerLabel="pages"
            size={150}
          />
        </Card>
      </CardRow>

      <Card>
        <CardHeader title={`Readiness over ${readiness.weeks.length} weeks`} />
        <TrendChart
          series={[
            { name: 'AEO readiness', color: 'chart-1', values: readiness.weeklyScores, filled: true },
            { name: readiness.leaderDomain, color: 'chart-4', values: readiness.leaderWeeklyScores, weight: 'thin' },
          ]}
          labels={readiness.weeks}
          height={180}
        />
      </Card>

      <Card padding="list" stacked={false}>
        <div className={styles.tableHeader}>
          <CardHeader
            title="Page by page"
            headline={
              <>
                Fix the pages AI <Accent>almost</Accent> quotes first.
              </>
            }
          />
        </div>
        <DataTable label="AEO readiness by page" columns={pageColumns} rows={readiness.pages} rowKey={(page) => page.path} minWidth={980} />
      </Card>
    </>
  );
}
