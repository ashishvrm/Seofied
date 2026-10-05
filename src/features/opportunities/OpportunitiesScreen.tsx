'use client';

import { useState } from 'react';
import { BubbleChart, DonutChart } from '@/components/charts';
import { DatasetBoundary } from '@/components/data/DatasetBoundary';
import { Accent, Button, Card, CardHeader, CardRow, FilterChips, Page, ScreenHero, Text } from '@/components/ui';
import { useDatasetQuery } from '@/data/hooks/useDatasetQueries';
import {
  contentMapDataset,
  opportunityKeywordsDataset,
  opportunityTopicsDataset,
  SEARCH_INTENTS,
  type KeywordOpportunity,
  type SearchIntent,
} from '@/domain/datasets/opportunityDatasets';
import { bestBets, COVERAGE_INFO, difficultyLabel, INTENT_INFO, isCompetitorGap } from '@/domain/opportunities/keywordOpportunity';
import { matchesQuery } from '@/domain/opportunities/OpportunityQuery';
import { formatNumber, pluralize } from '@/lib/format/formatters';
import { useActiveClient } from '../workspace/ActiveClientProvider';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import { ContentMap } from './components/ContentMap';
import { KeywordDrawer } from './components/KeywordDrawer';
import { OpportunitySearch } from './components/OpportunitySearch';
import { AllKeywordsTable, BestBetCards, CompetitorGapList, TopicCards, type OpportunityListActions } from './components/OpportunityLists';
import type { OpportunityInterpretation } from './opportunitiesApi';
import { useOpportunityActions } from './useOpportunityActions';
import styles from './OpportunitiesScreen.module.scss';

type OpportunityTab = 'best' | 'gaps' | 'map' | 'topics' | 'all';
type IntentFilter = 'all' | SearchIntent;

const INTENT_FILTERS: readonly { value: IntentFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  ...SEARCH_INTENTS.map((intent) => ({ value: intent, label: INTENT_INFO[intent].label })),
];
const DIFFICULTY_AXIS = { from: 25, to: 83 };
const VOLUME_AXIS_LOG = { from: 3.75, span: 1.2 };

/** Where the client can grow: keywords to win, gaps to close and topics to own, with one-click next steps. */
export function OpportunitiesScreen() {
  const client = useActiveClient();
  const { permissions } = useWorkspace();
  const topicsQuery = useDatasetQuery(opportunityTopicsDataset, client.id);
  const actions = useOpportunityActions();
  const [tab, setTab] = useState<OpportunityTab>('best');
  const [intent, setIntent] = useState<IntentFilter>('all');
  const [interpretation, setInterpretation] = useState<OpportunityInterpretation | null>(null);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [openKeyword, setOpenKeyword] = useState<string | null>(null);
  const topicNames = (topicsQuery.data?.value.items ?? []).map((topic) => topic.name);

  return (
    <Page>
      <DatasetBoundary definition={opportunityKeywordsDataset} ownerId={client.id}>
        {(research) => {
          const filtered = research.items.filter(
            (opportunity) => (intent === 'all' || opportunity.intent === intent) && (!interpretation || matchesQuery(opportunity, interpretation.query)),
          );
          const selectedOpportunities = research.items.filter((opportunity) => selected.has(opportunity.keyword));
          const openOpportunity = research.items.find((opportunity) => opportunity.keyword === openKeyword) ?? null;
          const gaps = filtered.filter(isCompetitorGap);
          const toggleSelected = (opportunity: KeywordOpportunity) =>
            setSelected((current) => {
              const next = new Set(current);
              if (!next.delete(opportunity.keyword)) next.add(opportunity.keyword);
              return next;
            });
          const listActions: OpportunityListActions = {
            canEdit: permissions.canEditClientData,
            isSelected: (opportunity) => selected.has(opportunity.keyword),
            onToggleSelected: toggleSelected,
            onOpen: (opportunity) => setOpenKeyword(opportunity.keyword),
            onTrack: (opportunity) => actions.track([opportunity]),
            onPlanContent: (opportunity) => actions.planContent([opportunity]),
          };
          const tabs: readonly { value: OpportunityTab; label: string; count?: number }[] = [
            { value: 'best', label: 'Best bets', count: bestBets(filtered).length },
            { value: 'gaps', label: 'Competitor gaps', count: gaps.length },
            { value: 'map', label: 'Content map' },
            { value: 'topics', label: 'Topics', count: topicNames.length },
            { value: 'all', label: 'All keywords', count: filtered.length },
          ];

          return (
            <>
              <ScreenHero
                eyebrow="Opportunities"
                context={`Only ${client.name}’s market · ${research.market} · ${pluralize(research.competitorCount, 'competitor')}`}
                title={
                  <>
                    Where you can <Accent>grow</Accent> next.
                  </>
                }
              >
                <OpportunitySearch clientId={client.id} topics={topicNames} interpretation={interpretation} onInterpreted={setInterpretation} />
              </ScreenHero>

              <CardRow>
                <Card grow={1.6} basis={440}>
                  <CardHeader
                    title="Effort vs. reward"
                    headline={
                      <>
                        Top-left is where the <Accent>quick wins</Accent> are.
                      </>
                    }
                  />
                  <BubbleChart
                    label="Keywords by difficulty and searches"
                    points={filtered.map((opportunity) => ({
                      key: opportunity.keyword,
                      x: ((opportunity.difficulty - DIFFICULTY_AXIS.from) / (DIFFICULTY_AXIS.to - DIFFICULTY_AXIS.from)) * 100,
                      y: ((Math.log10(Math.max(1, opportunity.monthlyVolume)) - VOLUME_AXIS_LOG.from) / VOLUME_AXIS_LOG.span) * 100,
                      size: Math.round(14 + opportunity.opportunityScore / 3.2),
                      color: INTENT_INFO[opportunity.intent].color,
                      label: opportunity.keyword,
                      detail: `${formatNumber(opportunity.monthlyVolume)} searches · ${difficultyLabel(opportunity.difficulty)} · you ${opportunity.position ? `#${opportunity.position}` : 'not ranking'}`,
                    }))}
                    quadrants={['Quick wins', 'Big bets', 'Fill-ins', 'Skip for now']}
                    xAxis={{ start: 'Easier', label: 'Difficulty →', end: 'Harder' }}
                    yAxisLabel="More searches ↑"
                    legend={SEARCH_INTENTS.map((searchIntent) => INTENT_INFO[searchIntent])}
                    onSelect={setOpenKeyword}
                  />
                </Card>
                <Card grow={1} basis={300}>
                  <CardHeader
                    title="What people want"
                    headline={
                      <>
                        Most searches are from people <Accent>ready to act.</Accent>
                      </>
                    }
                  />
                  <DonutChart
                    segments={SEARCH_INTENTS.map((searchIntent) => ({
                      label: INTENT_INFO[searchIntent].label,
                      value: research.items
                        .filter((opportunity) => opportunity.intent === searchIntent)
                        .reduce((total, opportunity) => total + opportunity.monthlyVolume, 0),
                      color: INTENT_INFO[searchIntent].color,
                    }))}
                    centerLabel="searches / month"
                    size={160}
                    insight={research.intentInsight}
                  />
                </Card>
              </CardRow>

              <div className={styles.filters}>
                <FilterChips options={tabs} value={tab} onChange={setTab} label="Opportunity view" />
                {tab !== 'map' && tab !== 'topics' ? <FilterChips options={INTENT_FILTERS} value={intent} onChange={setIntent} label="Search intent" /> : null}
              </div>

              {tab === 'best' ? <BestBetCards opportunities={bestBets(filtered)} actions={listActions} /> : null}
              {tab === 'gaps' ? <CompetitorGapList opportunities={gaps} actions={listActions} /> : null}
              {tab === 'all' ? <AllKeywordsTable opportunities={filtered} actions={listActions} /> : null}
              {tab === 'topics' ? (
                <DatasetBoundary definition={opportunityTopicsDataset} ownerId={client.id}>
                  {(value) => (
                    <TopicCards
                      topics={value.items}
                      canEdit={permissions.canEditClientData}
                      onPlanTopic={(topic) => actions.planTopic(topic.name, topic.topKeywords[0] ?? topic.name.toLowerCase())}
                    />
                  )}
                </DatasetBoundary>
              ) : null}
              {tab === 'map' ? (
                <DatasetBoundary definition={contentMapDataset} ownerId={client.id}>
                  {(value) => (
                    <ContentMap
                      topics={value.topics}
                      canEdit={permissions.canEditClientData}
                      onAct={(rowName, stage, cell) =>
                        actions.createTask({
                          title: `${rowName} · ${stage}: ${COVERAGE_INFO[cell.state].action.toLowerCase()}`,
                          area: 'content',
                          priority: cell.state === 'cannibal' ? 'high' : 'medium',
                        })
                      }
                    />
                  )}
                </DatasetBoundary>
              ) : null}

              {selectedOpportunities.length ? (
                <div className={styles.selectionBar} role="region" aria-label="Selected keywords">
                  <span>{pluralize(selectedOpportunities.length, 'keyword')} selected</span>
                  <Button
                    size="sm"
                    onClick={() => {
                      actions.track(selectedOpportunities);
                      setSelected(new Set());
                    }}
                  >
                    Track all
                  </Button>
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => {
                      actions.planContent(selectedOpportunities);
                      setSelected(new Set());
                    }}
                  >
                    One brief for all
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())} aria-label="Clear selection">
                    ×
                  </Button>
                </div>
              ) : null}

              <KeywordDrawer
                opportunity={openOpportunity}
                trendMonths={research.trendMonths}
                clientDomain={client.primaryDomain ?? ''}
                canEdit={permissions.canEditClientData}
                onClose={() => setOpenKeyword(null)}
                onTrack={(opportunity) => actions.track([opportunity])}
                onPlanContent={(opportunity) => actions.planContent([opportunity])}
              />
              {interpretation && filtered.length === 0 ? <Text tone="muted">Nothing matches that search — try wording it differently or clear it.</Text> : null}
            </>
          );
        }}
      </DatasetBoundary>
    </Page>
  );
}
