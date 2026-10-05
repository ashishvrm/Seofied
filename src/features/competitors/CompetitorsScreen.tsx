'use client';

import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { TrendChart } from '@/components/charts';
import { DatasetBoundary } from '@/components/data/DatasetBoundary';
import { QueryBoundary } from '@/components/data/QueryBoundary';
import { Accent, Button, Card, CardHeader, DeltaBadge, FormError, Page, ScreenHero, Text, TextInput, useToast } from '@/components/ui';
import { useCompetitorMutations, useWatchedCompetitorsQuery } from '@/data/hooks/useCompetitorQueries';
import { useDatasetQuery } from '@/data/hooks/useDatasetQueries';
import { CompetitorLandscape, type CompetitorCard } from '@/domain/competitors/CompetitorLandscape';
import { normalizeDomain } from '@/domain/competitors/watchedCompetitor';
import { competitorLandscapeDataset, competitorMovesDataset } from '@/domain/datasets/competitorDatasets';
import { overviewStrengthsDataset, overviewVisibilityTrendDataset } from '@/domain/datasets/overviewDatasets';
import { formatNumber, formatShortDate, pluralize } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import { useActiveClient } from '../workspace/ActiveClientProvider';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import { HeadToHead } from './components/HeadToHead';
import styles from './CompetitorsScreen.module.scss';

const COMPETITOR_COLORS = ['chart-4', 'chart-3', 'chart-6', 'chart-5', 'chart-2'] as const;

/** The competitors the client watches: who leads, who's growing, head-to-head and their latest moves. */
export function CompetitorsScreen() {
  const client = useActiveClient();
  const watchedQuery = useWatchedCompetitorsQuery(client.id);
  const landscapeQuery = useDatasetQuery(competitorLandscapeDataset, client.id);

  return (
    <Page>
      <QueryBoundary query={watchedQuery} loadingMessage="Loading competitors…">
        {(watched) => {
          const landscapeValue = landscapeQuery.data?.value;
          if (!landscapeValue) return <WatchList cards={watched.map((competitor) => ({ watched: competitor, metrics: null }))} />;
          const landscape = new CompetitorLandscape(landscapeValue.client, landscapeValue.competitors, watched);
          return <CompetitorOverview landscape={landscape} />;
        }}
      </QueryBoundary>
    </Page>
  );
}

function CompetitorOverview({ landscape }: { landscape: CompetitorLandscape }) {
  const client = useActiveClient();
  const leader = landscape.leader;
  const cards = landscape.cards();
  const [selectedDomain, setSelectedDomain] = useState<string | null>(null);
  const selected = cards.find((card) => card.watched.domain === selectedDomain && card.metrics)?.metrics ?? leader;
  const fasterGrowers = landscape.fasterGrowers();
  const gap = leader ? leader.visibility - landscape.client.visibility : 0;

  return (
    <>
      <ScreenHero
        eyebrow="Competitors"
        context={`${pluralize(cards.length, 'competitor')} watched · checked daily`}
        title={
          leader && gap > 0 ? (
            <>
              {capitalize(leader.domain.split('.')[0])} is <Accent>{gap.toFixed(1)} points</Accent> ahead
              {leader.visibilityChange < landscape.client.visibilityChange ? ' — and slowing' : ''}.
            </>
          ) : (
            <>
              You <Accent>lead</Accent> every competitor you watch.
            </>
          )
        }
        description={`${
          fasterGrowers.length === 0
            ? 'You’re growing faster than every competitor you watch.'
            : `You’re growing faster than everyone but ${fasterGrowers.map((competitor) => capitalize(competitor.domain.split('.')[0])).join(' and ')}.`
        } Pick a competitor to compare head to head.`}
      />

      <WatchList cards={cards} selectedDomain={selected?.domain ?? null} onSelect={setSelectedDomain} />

      <DatasetBoundary definition={overviewVisibilityTrendDataset} ownerId={client.id}>
        {(trend) => {
          const leaderTrend = leader ? trend.competitors.find((competitor) => competitor.domain === leader.domain) : undefined;
          const firstGap = leaderTrend ? (leaderTrend.values[0] ?? 0) - (trend.clientValues[0] ?? 0) : 0;
          return (
            <Card>
              <CardHeader
                title={`Visibility · ${trend.months.length} months`}
                headline={
                  leader && leaderTrend ? (
                    <>
                      The gap to {capitalize(leader.domain.split('.')[0])} went from {firstGap.toFixed(1)} points to <Accent>{gap.toFixed(1)}.</Accent>
                    </>
                  ) : undefined
                }
              />
              <TrendChart
                series={[
                  { name: 'You', color: 'chart-1', values: trend.clientValues, filled: true },
                  ...trend.competitors.map((competitor, index) => ({
                    name: competitor.domain,
                    color: COMPETITOR_COLORS[index % COMPETITOR_COLORS.length],
                    values: competitor.values,
                    weight: 'thin' as const,
                  })),
                ]}
                labels={trend.months}
                format={{ suffix: '%' }}
                height={220}
              />
            </Card>
          );
        }}
      </DatasetBoundary>

      {selected ? (
        <DatasetBoundary definition={overviewStrengthsDataset} ownerId={client.id}>
          {(strengths) => (
            <HeadToHead competitor={selected} metrics={landscape.headToHead(selected)} strengthAxes={strengths.axes} clientStrengths={strengths.client} />
          )}
        </DatasetBoundary>
      ) : null}

      <DatasetBoundary definition={competitorMovesDataset} ownerId={client.id}>
        {(moves) => (
          <Card padding="list" stacked={false}>
            <div className={styles.movesHeader}>
              <Text variant="label">Recent moves</Text>
            </div>
            {moves.items.map((move) => (
              <div key={`${move.date}-${move.domain}`} className={styles.move}>
                <span className={styles.moveDate}>{formatShortDate(move.date)}</span>
                <span className={styles.moveDomain}>{move.domain}</span>
                <span>{move.description}</span>
              </div>
            ))}
          </Card>
        )}
      </DatasetBoundary>
    </>
  );
}

type WatchListProps = { cards: readonly CompetitorCard[]; selectedDomain?: string | null; onSelect?: (domain: string) => void };

/** The watched competitors as cards, plus the form to watch another. */
function WatchList({ cards, selectedDomain = null, onSelect }: WatchListProps) {
  const client = useActiveClient();
  const { permissions } = useWorkspace();
  const { watch, stopWatching } = useCompetitorMutations(client.id);
  const { showToast } = useToast();
  const [domainInput, setDomainInput] = useState('');
  const [error, setError] = useState('');

  const addCompetitor = (event: FormEvent) => {
    event.preventDefault();
    const domain = normalizeDomain(domainInput);
    if (!domain) return setError('Enter a domain, like competitor.com.');
    if (cards.some((card) => card.watched.domain === domain)) return setError('You already watch that domain.');
    setError('');
    watch.mutate(
      { domain, position: cards.length },
      {
        onSuccess: () => {
          setDomainInput('');
          showToast(`Watching ${domain} — first comparison after tonight’s check.`);
        },
        onError: () => setError('We couldn’t add that competitor. Please try again.'),
      },
    );
  };

  return (
    <div className={styles.cards}>
      {cards.map(({ watched, metrics }) => (
        <Card
          key={watched.id}
          className={classNames(styles.card, onSelect && metrics && styles.selectable, selectedDomain === watched.domain && styles.selected)}
          {...(metrics && onSelect ? selectableProps(() => onSelect(watched.domain), selectedDomain === watched.domain) : {})}
        >
          <span className={styles.domain}>{watched.domain}</span>
          {metrics ? (
            <>
              <div className={styles.visibility}>
                <span className={styles.visibilityValue}>{metrics.visibility}%</span>
                <DeltaBadge value={metrics.visibilityChange} suffix=" pts" />
              </div>
              <Text variant="caption">
                {formatNumber(metrics.pageOneKeywords)} on page one · {metrics.aiAnswerShare}% in AI
              </Text>
              <p className={styles.note}>{metrics.latestMove}</p>
            </>
          ) : (
            <Text variant="caption">Collecting data — the first comparison arrives after the next daily check.</Text>
          )}
          {permissions.canEditClientData ? (
            <Button
              size="sm"
              variant="ghost"
              onClick={(event) => {
                event.stopPropagation();
                stopWatching.mutate(watched.id, { onSuccess: () => showToast(`Stopped watching ${watched.domain}.`) });
              }}
            >
              Stop watching
            </Button>
          ) : null}
        </Card>
      ))}
      {permissions.canEditClientData ? (
        <Card className={styles.card}>
          <form className={styles.addForm} onSubmit={addCompetitor}>
            <Text variant="label">Watch another competitor</Text>
            <TextInput
              appearance="pill"
              value={domainInput}
              onChange={(event) => setDomainInput(event.target.value)}
              placeholder="competitor.com"
              aria-label="Competitor domain"
            />
            <FormError>{error}</FormError>
            <Button type="submit" size="sm" variant="primary" isBusy={watch.isPending}>
              Watch
            </Button>
          </form>
        </Card>
      ) : null}
    </div>
  );
}

/** Makes a card behave like a toggle button for mouse and keyboard. */
function selectableProps(onSelect: () => void, isSelected: boolean) {
  return {
    role: 'button',
    tabIndex: 0,
    'aria-pressed': isSelected,
    onClick: onSelect,
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      onSelect();
    },
  };
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
