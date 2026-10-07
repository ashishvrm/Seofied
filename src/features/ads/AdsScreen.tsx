'use client';

import { BarList, DonutChart, TrendChart } from '@/components/charts';
import { DatasetBoundary } from '@/components/data/DatasetBoundary';
import { Accent, Card, CardHeader, CardRow, Page, ScreenHero } from '@/components/ui';
import { adviseOnPaidKeyword, freeClickShare } from '@/domain/ads/PaidKeywordAdvice';
import { adOverviewDataset, competitorAdsDataset, paidKeywordsDataset, type SpendSeries } from '@/domain/datasets/adDatasets';
import type { DatasetValue } from '@/domain/datasets/DatasetDefinition';
import { formatCompact, formatMetric } from '@/lib/format/formatters';
import { competitorColor, type PaletteColor } from '@/lib/ui/paletteColor';
import { IntegrationBanner } from '../integrations/IntegrationBanner';
import { useActiveClient } from '../workspace/ActiveClientProvider';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import { CompetitorAdCards } from './components/CompetitorAdCards';
import { PaidKeywordTable } from './components/PaidKeywordTable';
import { useAdActions } from './useAdActions';

type AdOverview = DatasetValue<typeof adOverviewDataset>;

const CLIENT_COLOR: PaletteColor = 'chart-1';
const THOUSAND = 1000;

/** Paid search on the client's keywords: what everyone spends, where clicks come from and where ads are wasted. */
export function AdsScreen() {
  const client = useActiveClient();

  return (
    <Page>
      <DatasetBoundary definition={adOverviewDataset} ownerId={client.id}>
        {(overview) => <AdsOverview overview={overview} />}
      </DatasetBoundary>
    </Page>
  );
}

function AdsOverview({ overview }: { overview: AdOverview }) {
  const client = useActiveClient();
  const { permissions } = useWorkspace();
  const actions = useAdActions();
  const latest = (series: SpendSeries) => series.monthlySpend.at(-1) ?? 0;
  const clientSpend = overview.spend.find((series) => series.isClient);
  const competitors = overview.spend.filter((series) => !series.isClient);
  const biggestSpender = [...competitors].sort((first, second) => latest(second) - latest(first))[0];
  const spendRatio = clientSpend && biggestSpender && latest(clientSpend) > 0 ? latest(biggestSpender) / latest(clientSpend) : null;
  const freeShare = freeClickShare(overview.monthlyClicks);
  const colorOf = (series: SpendSeries, index: number): PaletteColor => (series.isClient ? CLIENT_COLOR : competitorColor(index));

  return (
    <>
      <ScreenHero
        eyebrow="Ads"
        context="Paid search on your keywords · estimates"
        title={
          overview.overlap.monthlySavings > 0 ? (
            <>
              You could save <Accent>{formatMetric(overview.overlap.monthlySavings, 'currency')} a month.</Accent>
            </>
          ) : (
            'Your ads and free rankings work together.'
          )
        }
        description={`You pay for ${overview.overlap.topThreeKeywords} keywords where you already rank top 3 for free. Pausing ads on the ${overview.overlap.numberOneKeywords} where you’re #1 barely changes traffic.`}
        visual={
          <div>
            <CardHeader title="Spend / month" />
            <BarList
              label="Estimated monthly ad spend"
              items={[...overview.spend]
                .sort((first, second) => latest(second) - latest(first))
                .map((series) => ({
                  label: series.isClient ? 'You' : series.domain,
                  value: latest(series),
                  displayValue: formatMetric(latest(series), 'currency'),
                  isHighlighted: series.isClient,
                }))}
            />
          </div>
        }
      />

      <IntegrationBanner providerKey="google_ads">Connect Google Ads to replace estimates with your real spend and conversions.</IntegrationBanner>

      <CardRow>
        <Card grow={1.6} basis={420}>
          <CardHeader
            title="Monthly ad spend · estimated"
            headline={
              spendRatio && spendRatio > 1 ? (
                <>
                  {biggestSpender.domain} spends <Accent>{spendRatio.toFixed(1)}×</Accent> what you do.
                </>
              ) : (
                <>
                  You <Accent>outspend</Accent> every competitor.
                </>
              )
            }
          />
          <TrendChart
            series={overview.spend.map((series, index) => ({
              name: series.isClient ? 'You' : series.domain,
              color: colorOf(series, index),
              values: series.monthlySpend.map((dollars) => Math.round(dollars / THOUSAND)),
              filled: series.isClient,
              weight: series.isClient ? undefined : ('thin' as const),
            }))}
            labels={overview.months}
            format={{ prefix: '$', suffix: 'K' }}
            height={200}
          />
        </Card>
        <Card grow={1} basis={280}>
          <CardHeader
            title="Where your clicks come from"
            headline={
              <>
                <Accent>{freeShare}%</Accent> are free.
              </>
            }
          />
          <DonutChart
            segments={[
              { label: 'Free (organic)', value: overview.monthlyClicks.organic, color: CLIENT_COLOR },
              { label: 'Paid ads', value: overview.monthlyClicks.paid, color: 'chart-4' },
            ]}
            totalLabel={formatCompact(overview.monthlyClicks.organic + overview.monthlyClicks.paid)}
            centerLabel="clicks / month"
            size={160}
          />
        </Card>
      </CardRow>

      <DatasetBoundary definition={paidKeywordsDataset} ownerId={client.id}>
        {({ items }) => (
          <PaidKeywordTable
            keywords={items}
            competitors={competitors.map((series) => series.domain)}
            adviceFor={adviseOnPaidKeyword}
            canEdit={permissions.canEditClientData}
            isSaving={actions.isSaving}
            isPlanned={actions.isPlanned}
            onPlan={actions.planAdvice}
            onExport={() => actions.exportKeywords(items, adviseOnPaidKeyword)}
          />
        )}
      </DatasetBoundary>

      <DatasetBoundary definition={competitorAdsDataset} ownerId={client.id}>
        {({ items }) => <CompetitorAdCards ads={items} />}
      </DatasetBoundary>
    </>
  );
}
