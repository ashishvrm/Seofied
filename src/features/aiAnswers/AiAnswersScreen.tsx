'use client';

import { useState } from 'react';
import { DonutChart } from '@/components/charts';
import { DatasetBoundary } from '@/components/data/DatasetBoundary';
import { Accent, Button, Card, CardRow, Cluster, Page, ScreenHero, SegmentedControl, Text, useToast } from '@/components/ui';
import { useDatasetQuery } from '@/data/hooks/useDatasetQueries';
import { useSetting } from '@/data/hooks/useSettingQueries';
import { llmsTxtGeneratedAtSetting, pendingQuestionsSetting, requestedCrawlerFixesSetting } from '@/domain/aiAnswers/aiAnswerSettings';
import { LlmsTxtDocument } from '@/domain/aiAnswers/LlmsTxtDocument';
import { aiReadinessDataset, aiSourcesDataset, aiVisibilityDataset } from '@/domain/datasets/aiAnswerDatasets';
import { pageInventoryDataset } from '@/domain/datasets/pageDatasets';
import { downloadTextFile } from '@/lib/browser/downloadFile';
import { pluralize } from '@/lib/format/formatters';
import { useUrlTab } from '@/lib/hooks/useUrlTab';
import { useActiveClient } from '../workspace/ActiveClientProvider';
import { useWorkActions } from '../workspace/useWorkActions';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import { SERIES_COLORS } from './aiAnswerColors';
import { ReadinessTab, type ReadinessActions } from './components/ReadinessTab';
import { SourcesTab } from './components/SourcesTab';
import { TrackQuestionsDialog } from './components/TrackQuestionsDialog';
import { VisibilityTab } from './components/VisibilityTab';

const TABS = [
  { value: 'visibility', label: 'Visibility' },
  { value: 'readiness', label: 'AEO readiness' },
  { value: 'sources', label: 'Sources' },
] as const;

const AI_SOURCE = 'From AI answers';

/** How often AI assistants recommend the client, how ready its pages are to be quoted, and who AI cites instead. */
export function AiAnswersScreen() {
  const client = useActiveClient();
  const { permissions } = useWorkspace();
  const { addTask, addContentIdea } = useWorkActions();
  const { showToast } = useToast();
  const [tab, openTab] = useUrlTab(TABS);
  const [isTrackingQuestions, setIsTrackingQuestions] = useState(false);
  const pendingQuestions = useSetting(pendingQuestionsSetting, client.id);
  const requestedFixes = useSetting(requestedCrawlerFixesSetting, client.id);
  const llmsTxtGeneratedAt = useSetting(llmsTxtGeneratedAtSetting, client.id);
  const pages = useDatasetQuery(pageInventoryDataset, client.id).data?.value.items ?? [];
  const canEdit = permissions.canEditClientData;

  const readinessActions: ReadinessActions = {
    canEdit,
    requestedCrawlerFixes: requestedFixes.value,
    llmsTxtGeneratedAt: llmsTxtGeneratedAt.value,
    onAllowCrawler: (crawler) => {
      addTask(
        { title: `Allow ${crawler.name} in robots.txt (${crawler.purpose})`, area: 'ai', assigneeName: 'Dev team', priority: 'high' },
        `${crawler.name}: robots.txt change added to the dev team’s tasks.`,
      );
      requestedFixes.save([...requestedFixes.value, crawler.name]);
    },
    onGenerateLlmsTxt: () => {
      const document = LlmsTxtDocument.build({ clientName: client.name, industry: client.industry, primaryDomain: client.primaryDomain ?? '', pages });
      downloadTextFile('llms.txt', document.text, 'text/plain;charset=utf-8');
      if (llmsTxtGeneratedAt.value === null) {
        addTask(
          { title: `Publish llms.txt at ${client.primaryDomain ?? 'the site root'}/llms.txt`, area: 'ai', assigneeName: 'Dev team', priority: 'medium' },
          'llms.txt downloaded — publishing added to the dev team’s tasks.',
        );
        llmsTxtGeneratedAt.save(new Date().toISOString());
      }
    },
    onFixPage: (page) => addTask({ title: `${page.bestFix} — ${page.path}`, area: 'ai', priority: page.score < 40 ? 'high' : 'medium' }),
  };

  return (
    <Page>
      <DatasetBoundary definition={aiVisibilityDataset} ownerId={client.id}>
        {(visibility) => (
          <>
            <CardRow>
              <ScreenHero
                eyebrow="AI answers"
                context={`${visibility.questionsTracked + pendingQuestions.value.length} questions · ${visibility.cadence}`}
                title={
                  <>
                    AI assistants mention you in <Accent>{visibility.shareOfVoice}%</Accent> of answers.
                  </>
                }
                description={visibility.narrative}
              >
                {canEdit ? (
                  <Cluster>
                    <Button variant="primary" onClick={() => setIsTrackingQuestions(true)}>
                      Track more questions
                    </Button>
                  </Cluster>
                ) : null}
              </ScreenHero>
              <Card grow={1} basis={300}>
                <Text variant="label">Share of voice</Text>
                <DonutChart
                  segments={visibility.shareByBrand.map((brand, index) => ({
                    label: brand.isClient ? 'You' : brand.domain,
                    value: brand.share,
                    color: SERIES_COLORS[index],
                  }))}
                  totalLabel={`${visibility.shareOfVoice}%`}
                  centerLabel="your share"
                  hideValues
                  size={150}
                />
              </Card>
            </CardRow>

            <SegmentedControl options={TABS} value={tab} onChange={openTab} label="AI answers view" />

            {tab === 'visibility' ? (
              <VisibilityTab
                visibility={visibility}
                pendingQuestions={pendingQuestions.value}
                canEdit={canEdit}
                onImproveAnswer={(answer) =>
                  addContentIdea({
                    title: answer.question,
                    targetKeyword: answer.question.toLowerCase().replace(/[?]/g, ''),
                    topic: 'AI answers',
                    source: AI_SOURCE,
                  })
                }
                onCloseGap={(gap) => addContentIdea({ title: gap.topic, targetKeyword: gap.targetKeyword, topic: 'AI answers', source: AI_SOURCE })}
              />
            ) : null}
            {tab === 'readiness' ? (
              <DatasetBoundary definition={aiReadinessDataset} ownerId={client.id}>
                {(readiness) => <ReadinessTab readiness={readiness} actions={readinessActions} />}
              </DatasetBoundary>
            ) : null}
            {tab === 'sources' ? (
              <DatasetBoundary definition={aiSourcesDataset} ownerId={client.id}>
                {(sources) => (
                  <SourcesTab
                    sources={sources}
                    canEdit={canEdit}
                    onAddTask={(source) => addTask({ title: `${source.action} (${source.domain})`, area: 'ai', priority: 'medium' })}
                  />
                )}
              </DatasetBoundary>
            ) : null}

            <TrackQuestionsDialog
              isOpen={isTrackingQuestions}
              onClose={() => setIsTrackingQuestions(false)}
              onTrack={(questions) => {
                const next = [...new Set([...pendingQuestions.value, ...questions])];
                pendingQuestions.save(next);
                showToast(`${pluralize(next.length - pendingQuestions.value.length, 'question')} added — first answers after tomorrow’s run.`);
              }}
            />
          </>
        )}
      </DatasetBoundary>
    </Page>
  );
}
