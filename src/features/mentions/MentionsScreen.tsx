'use client';

import { useState } from 'react';
import { BarList, TrendChart } from '@/components/charts';
import { QueryBoundary } from '@/components/data/QueryBoundary';
import {
  Accent,
  Button,
  Card,
  CardHeader,
  CardRow,
  EmptyState,
  LoadingState,
  NoticeBanner,
  Page,
  ScreenHero,
  StatTile,
  StatTileRow,
  Text,
} from '@/components/ui';
import { useMentionQueriesQuery, useMentionsQuery } from '@/data/hooks/useMentionQueries';
import { EMPTY_MENTION_QUERY, MENTION_SOURCE_INFO, type Mention, type MentionQuery, type MentionQueryInput } from '@/domain/mentions/mention';
import { mentionStats, weeklyMentionCounts, wholeNumberCeiling } from '@/domain/mentions/mentionStats';
import { formatNumber, pluralize } from '@/lib/format/formatters';
import { categoryColor } from '@/lib/ui/paletteColor';
import { useActiveClient } from '../workspace/ActiveClientProvider';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import { MentionFeed } from './components/MentionFeed';
import { MentionQueriesDialog } from './components/MentionQueriesDialog';
import styles from './MentionsScreen.module.scss';

const CHART_DAYS = 30;
const CHART_WEEKS = 12;
const weekLabel = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

/** Where the client is talked about — news, Hacker News, Bluesky and their own feeds — and which mentions deserve a link. */
export function MentionsScreen() {
  const client = useActiveClient();
  const queriesQuery = useMentionQueriesQuery(client.id);
  return (
    <Page>
      <QueryBoundary query={queriesQuery} loadingMessage="Loading mentions…">
        {(queries) => <MentionsView queries={queries} />}
      </QueryBoundary>
    </Page>
  );
}

function MentionsView({ queries }: { queries: readonly MentionQuery[] }) {
  const client = useActiveClient();
  const { permissions } = useWorkspace();
  const canEdit = permissions.canEditClientData;
  const mentionsQuery = useMentionsQuery(client.id);
  const [dialog, setDialog] = useState<{ draft: MentionQueryInput | null } | null>(null);

  const openManager = () => setDialog({ draft: null });
  const startWatching = () => setDialog({ draft: { ...EMPTY_MENTION_QUERY, name: client.name, terms: [client.name] } });
  const dialogElement = (
    <MentionQueriesDialog
      isOpen={dialog !== null}
      clientId={client.id}
      queries={queries}
      canEdit={canEdit}
      initialDraft={dialog?.draft ?? null}
      onClose={() => setDialog(null)}
    />
  );

  if (!queries.length) {
    return (
      <>
        <ScreenHero
          eyebrow="Mentions"
          context="Brand monitoring"
          title={
            <>
              Know when people <Accent>talk about {client.name}</Accent>.
            </>
          }
          description="We check news worldwide, Hacker News, Bluesky and any feeds you add every hour, and flag mentions that don’t link to the site — each one is an easy link request."
        />
        {canEdit ? (
          <Card padding="hero">
            <div className={styles.setup}>
              <Text variant="lead">Start with the brand name</Text>
              <Text variant="caption">
                Add context words if the name is ambiguous (for “{client.name}”, perhaps what the business does or where), and exclude phrases that mean
                something else. You can watch products, people and competitors too.
              </Text>
              <div>
                <Button variant="primary" onClick={startWatching}>
                  Watch {client.name}
                </Button>
              </div>
            </div>
          </Card>
        ) : (
          <EmptyState message="No mentions are being watched for this client yet. Ask an editor to set it up." />
        )}
        {dialogElement}
      </>
    );
  }

  const mentions = mentionsQuery.data ?? [];
  const stats = mentionStats(mentions, CHART_DAYS);
  const failing = queries.filter((query) => query.isActive && query.lastError);
  const paused = queries.filter((query) => !query.isActive).length;

  return (
    <>
      <ScreenHero
        eyebrow="Mentions"
        context={`${pluralize(queries.length, 'query', 'queries')} watched${paused ? ` (${paused} paused)` : ''} · checked hourly`}
        title={
          stats.newCount ? (
            <>
              <Accent>{pluralize(stats.newCount, 'new mention')}</Accent> to review.
            </>
          ) : (
            <>
              You’re <Accent>up to date</Accent> on mentions.
            </>
          )
        }
        description={
          stats.unlinked
            ? `${pluralize(stats.unlinked, 'mention')} in the last ${CHART_DAYS} days ${stats.unlinked === 1 ? 'doesn’t' : 'don’t'} link to the site — ask the authors to add one.`
            : `Mentions from the last ${CHART_DAYS} days. We open each page to check whether it links to the site.`
        }
        actions={
          <Button size="sm" onClick={openManager}>
            {canEdit ? 'Manage queries' : 'Queries'}
          </Button>
        }
      >
        <StatTileRow>
          <StatTile label={`Mentions, ${CHART_DAYS} days`} value={formatNumber(stats.total)} />
          <StatTile label="New to review" value={formatNumber(stats.newCount)} />
          <StatTile label="Without a link" value={formatNumber(stats.unlinked)} tone={stats.unlinked ? 'danger' : 'default'} />
          <StatTile label="Linking to the site" value={formatNumber(stats.linked)} tone={stats.linked ? 'success' : 'default'} />
        </StatTileRow>
      </ScreenHero>

      {failing.length ? (
        <NoticeBanner
          lead={`${failing[0].name}:`}
          action={
            <Button size="sm" variant="ghost" onClick={openManager}>
              Review
            </Button>
          }
        >
          {failing[0].lastError}
          {failing.length > 1 ? ` (and ${pluralize(failing.length - 1, 'other query', 'other queries')})` : ''}
        </NoticeBanner>
      ) : null}

      {mentionsQuery.isPending ? (
        <LoadingState message="Loading mentions…" />
      ) : mentionsQuery.isError ? (
        <EmptyState tone="error" message="We couldn’t load the mentions." actionLabel="Try again" onAction={() => void mentionsQuery.refetch()} />
      ) : (
        <>
          <MentionCharts stats={stats} mentions={mentions} />
          <MentionFeed clientId={client.id} clientName={client.name} mentions={mentions} queries={queries} canEdit={canEdit} />
        </>
      )}
      {dialogElement}
    </>
  );
}

function MentionCharts({ stats, mentions }: { stats: ReturnType<typeof mentionStats>; mentions: readonly Mention[] }) {
  const weekly = weeklyMentionCounts(mentions, CHART_WEEKS);
  return (
    <CardRow align="start">
      <Card grow={2} basis={420}>
        <CardHeader title="Mentions per week" description={`Last ${CHART_WEEKS} weeks, by publication date.`} />
        <TrendChart
          labels={weekly.map((week) => weekLabel.format(new Date(week.weekStart)))}
          series={[{ name: 'Mentions', color: 'chart-1', values: weekly.map((week) => week.count), filled: true }]}
          height={180}
          minimum={0}
          maximum={wholeNumberCeiling(weekly.map((week) => week.count))}
          showLegend={false}
        />
      </Card>
      <Card grow={1} basis={280}>
        <CardHeader title="Where they come from" />
        {stats.total ? (
          <>
            <BarList
              label="Mentions by source"
              items={stats.bySource.map((entry) => ({
                label: MENTION_SOURCE_INFO[entry.source].label,
                value: entry.count,
                displayValue: formatNumber(entry.count),
                color: MENTION_SOURCE_INFO[entry.source].color,
              }))}
            />
            <Text variant="label">Top sites</Text>
            <BarList
              label="Mentions by site"
              items={stats.topDomains.map((entry, index) => ({
                label: entry.domain,
                value: entry.count,
                displayValue: formatNumber(entry.count),
                color: categoryColor(index),
              }))}
            />
          </>
        ) : (
          <Text variant="caption">Nothing in the last {CHART_DAYS} days yet. New queries look back a week on their first check.</Text>
        )}
      </Card>
    </CardRow>
  );
}
