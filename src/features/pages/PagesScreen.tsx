'use client';

import { useState } from 'react';
import { DonutChart, Sparkline, TrendChart } from '@/components/charts';
import { DatasetBoundary } from '@/components/data/DatasetBoundary';
import {
  Accent,
  AiInsight,
  Badge,
  Button,
  ButtonLink,
  Card,
  CardRow,
  DataTable,
  DeltaBadge,
  FilterChips,
  Page,
  ScreenHero,
  Text,
  type DataTableColumn,
} from '@/components/ui';
import { useDatasetQuery } from '@/data/hooks/useDatasetQueries';
import { DataProvenance } from '@/components/data/DataProvenance/DataProvenance';
import { useSiteAuditsQuery } from '@/data/hooks/useSiteAuditQueries';
import { aiVisibilityDataset } from '@/domain/datasets/aiAnswerDatasets';
import { searchConsoleQueryPagesDataset } from '@/domain/datasets/analyticsDatasets';
import { pageInventoryDataset, type PageStatus, type PageSummary } from '@/domain/datasets/pageDatasets';
import { snapshotState, type ProvenanceItem } from '@/domain/datasets/provenance';
import { withSearchKeywords } from '@/domain/pages/pageKeywords';
import { reportedAudits } from '@/domain/siteAudit/siteAudit';
import { overviewTrafficBySectionDataset } from '@/domain/datasets/overviewDatasets';
import { routes } from '@/domain/navigation/routes';
import { isSlipping, pageStatusInfo } from '@/domain/pages/pageHealth';
import { cannibalizedPaths, findCannibalization } from '@/domain/rankings/cannibalization';
import { formatCompact, formatNumber, pluralize } from '@/lib/format/formatters';
import { categoryColor } from '@/lib/ui/paletteColor';
import { useActiveClient } from '../workspace/ActiveClientProvider';
import { useWorkActions } from '../workspace/useWorkActions';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import styles from './PagesScreen.module.scss';

type PageFilter = 'all' | Exclude<PageStatus, 'healthy'>;

const FILTERS: readonly { value: PageFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'declining', label: 'Declining' },
  { value: 'decaying', label: 'Decaying' },
  { value: 'issue', label: 'Issue' },
];

/** The client's top pages: where visits come from, which pages are slipping and what to do about it. */
export function PagesScreen() {
  const client = useActiveClient();
  const trafficQuery = useDatasetQuery(overviewTrafficBySectionDataset, client.id);
  const sections = trafficQuery.data?.value.sections ?? [];
  const totalMonthlyVisits = sections.reduce((total, section) => total + section.monthlyVisits, 0);
  const inventorySnapshot = useDatasetQuery(pageInventoryDataset, client.id).data;
  const queryPagesSnapshot = useDatasetQuery(searchConsoleQueryPagesDataset, client.id).data;
  const aiSnapshot = useDatasetQuery(aiVisibilityDataset, client.id).data;
  const latestAudit = reportedAudits(useSiteAuditsQuery(client.id).data ?? []).current;
  const competingQueries = cannibalizedPaths(findCannibalization(queryPagesSnapshot?.value.rows ?? []));

  const provenance: ProvenanceItem[] = [
    {
      label: 'Page list & visits',
      source: 'Google Analytics 4 · landing pages',
      state: snapshotState(inventorySnapshot),
      refreshedAt: inventorySnapshot?.refreshedAt,
    },
    {
      label: 'Keywords per page',
      source: 'Search Console · queries × pages',
      state: snapshotState(queryPagesSnapshot ?? inventorySnapshot),
      refreshedAt: (queryPagesSnapshot ?? inventorySnapshot)?.refreshedAt,
    },
    { label: 'AI citations', source: 'AI answer tracking', state: snapshotState(aiSnapshot), refreshedAt: aiSnapshot?.refreshedAt },
    {
      label: 'Technical issues',
      source: latestAudit ? `Site audit · ${formatNumber(latestAudit.pagesCrawled)} pages crawled` : 'Site audit',
      state: latestAudit ? 'live' : 'missing',
      refreshedAt: latestAudit?.finishedAt,
    },
  ];

  return (
    <Page>
      <DatasetBoundary definition={pageInventoryDataset} ownerId={client.id}>
        {(storedInventory) => {
          const inventory = { ...storedInventory, items: withSearchKeywords(storedInventory.items, queryPagesSnapshot?.value.rows ?? []) };
          const topVisits = inventory.items.reduce((total, page) => total + page.monthlyVisits, 0);
          const slipping = inventory.items.filter(isSlipping).length;
          return (
            <>
              <CardRow>
                <ScreenHero
                  eyebrow="Pages"
                  context={`${formatNumber(inventory.totalPages)} pages · ${pluralize(inventory.siteCount, 'site')} · updated daily`}
                  title={
                    totalMonthlyVisits ? (
                      <>
                        Your top {inventory.items.length} pages bring <Accent>{Math.round((topVisits / totalMonthlyVisits) * 100)}%</Accent> of visits.
                      </>
                    ) : (
                      <>
                        Your top {inventory.items.length} pages bring <Accent>{formatCompact(topVisits)}</Accent> visits a month.
                      </>
                    )
                  }
                  description={`${slipping ? `${pluralize(slipping, 'page')} ${slipping === 1 ? 'is' : 'are'} slipping. ` : ''}Seofied spots ageing content before it falls off page one, and tells you whether to fix or refresh.`}
                />
                {sections.length ? (
                  <Card grow={1} basis={300}>
                    <Text variant="label">Visits by section</Text>
                    <DonutChart
                      segments={sections.map((section, index) => ({ label: section.name, value: section.monthlyVisits, color: categoryColor(index) }))}
                      centerLabel="visits / month"
                      size={150}
                    />
                  </Card>
                ) : null}
              </CardRow>
              <DataProvenance items={provenance} />
              <PageExplorer pages={inventory.items} weeks={inventory.weeks} competingQueries={competingQueries} />
            </>
          );
        }}
      </DatasetBoundary>
    </Page>
  );
}

type PageExplorerProps = {
  pages: readonly PageSummary[];
  weeks: readonly string[];
  /** Paths that compete with another page in Google, and for how many queries. */
  competingQueries: ReadonlyMap<string, number>;
};

function PageExplorer({ pages, weeks, competingQueries }: PageExplorerProps) {
  const client = useActiveClient();
  const { permissions } = useWorkspace();
  const { addContentIdea, isSaving } = useWorkActions();
  const [filter, setFilter] = useState<PageFilter>('all');
  const [selectedPath, setSelectedPath] = useState(pages[0]?.path ?? null);
  const visible = filter === 'all' ? pages : pages.filter((page) => page.status === filter);
  const selected = pages.find((page) => page.path === selectedPath) ?? pages[0];

  const planRefresh = (page: PageSummary) =>
    addContentIdea(
      { title: `Refresh ${page.path}`, targetKeyword: page.topKeyword, topic: page.section, source: 'Refresh from Pages' },
      'Refresh added to Content as an idea — build its brief there.',
    );

  const columns: DataTableColumn<PageSummary>[] = [
    {
      key: 'page',
      header: 'Page',
      width: 'minmax(200px, 2fr)',
      render: (page) => (
        <>
          <span className={styles.path}>{page.path}</span>
          <span className={styles.section}>
            {page.section}
            {competingQueries.has(page.path) ? (
              <span className={styles.competing}> · competes for {pluralize(competingQueries.get(page.path) ?? 0, 'query', 'queries')}</span>
            ) : null}
          </span>
        </>
      ),
    },
    {
      key: 'visits',
      header: 'Visits/mo',
      width: '90px',
      align: 'end',
      render: (page) => <span className={styles.value}>{formatNumber(page.monthlyVisits)}</span>,
    },
    { key: 'change', header: '90 days', width: '80px', align: 'end', render: (page) => <DeltaBadge value={page.change90d} suffix="%" /> },
    {
      key: 'trend',
      header: 'Trend',
      width: '100px',
      render: (page) => (
        <Sparkline values={page.weeklyVisits} variant="solid" color={page.change90d < 0 ? 'chart-5' : 'success'} label={`${page.path} weekly visits`} />
      ),
    },
    { key: 'keywords', header: 'Keywords', width: '80px', align: 'end', render: (page) => page.rankingKeywords },
    { key: 'ai', header: 'AI cites', width: '70px', align: 'end', render: (page) => page.aiCitations },
    {
      key: 'status',
      header: 'Status',
      width: '100px',
      render: (page) => <Badge color={pageStatusInfo(page.status).color}>{pageStatusInfo(page.status).label}</Badge>,
    },
  ];

  return (
    <CardRow align="start">
      <Card padding="list" stacked={false} grow={2.2} basis={560}>
        <div className={styles.toolbar}>
          <FilterChips
            options={FILTERS.map((option) => ({
              ...option,
              count: option.value === 'all' ? pages.length : pages.filter((page) => page.status === option.value).length,
            }))}
            value={filter}
            onChange={setFilter}
            label="Show pages"
          />
        </div>
        <DataTable
          label="Top pages"
          columns={columns}
          rows={visible}
          rowKey={(page) => page.path}
          selectedRowKey={selected?.path}
          onSelectRow={(page) => setSelectedPath(page.path)}
          emptyMessage="No pages in this state."
        />
      </Card>
      {selected ? (
        <Card grow={1} basis={320}>
          <div className={styles.detailHeader}>
            <Text variant="label">Selected page</Text>
            <Badge color={pageStatusInfo(selected.status).color}>{pageStatusInfo(selected.status).label}</Badge>
          </div>
          <span className={styles.detailPath}>{selected.path}</span>
          <div className={styles.metrics}>
            <Metric label="Visits/mo" value={formatNumber(selected.monthlyVisits)} />
            <Metric label="Keywords" value={formatNumber(selected.rankingKeywords)} />
            <Metric label="AI cites" value={formatNumber(selected.aiCitations)} />
          </div>
          <TrendChart
            series={[
              { name: 'This year', color: 'chart-1', values: selected.weeklyVisits, filled: true },
              { name: 'Last year', color: 'muted', values: selected.lastYearWeeklyVisits, style: 'dashed', weight: 'thin' },
            ]}
            labels={weeks}
            height={160}
          />
          <AiInsight>{pageStatusInfo(selected.status).advice}</AiInsight>
          {competingQueries.has(selected.path) ? (
            <div className={styles.competingNote}>
              <Text variant="caption">
                Another of your pages competes with this one for {pluralize(competingQueries.get(selected.path) ?? 0, 'query', 'queries')} in Google.
              </Text>
              <ButtonLink size="sm" variant="ghost" href={routes.clientScreen(client, 'rankings', { tab: 'cannibalization' })}>
                See cannibalization →
              </ButtonLink>
            </div>
          ) : null}
          {pageStatusInfo(selected.status).action === 'openFix' ? (
            <ButtonLink variant="primary" href={routes.clientScreen(client, 'audit', selected.issueKey ? { issue: selected.issueKey } : undefined)}>
              Open the fix
            </ButtonLink>
          ) : null}
          {pageStatusInfo(selected.status).action === 'refresh' && permissions.canEditClientData ? (
            <Button variant="primary" onClick={() => planRefresh(selected)} isBusy={isSaving}>
              Refresh this page
            </Button>
          ) : null}
        </Card>
      ) : null}
    </CardRow>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <Text variant="caption">{label}</Text>
      <span className={styles.metricValue}>{value}</span>
    </div>
  );
}
