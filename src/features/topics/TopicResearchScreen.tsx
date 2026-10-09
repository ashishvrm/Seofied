'use client';

import { useState, type FormEvent } from 'react';
import { Accent, Button, Card, CardHeader, ConfirmDialog, EmptyState, Page, ScreenHero, Text, TextInput, useToast } from '@/components/ui';
import { useContentMutations, useContentQuery } from '@/data/hooks/useContentQueries';
import { useDatasetQuery } from '@/data/hooks/useDatasetQueries';
import { useTopicMapMutations, useTopicMapsQuery } from '@/data/hooks/useTopicMapQueries';
import { stageLabel } from '@/domain/content/contentItem';
import { searchConsoleDataset } from '@/domain/datasets/analyticsDatasets';
import { routes } from '@/domain/navigation/routes';
import { rankingKeywordsDataset } from '@/domain/datasets/rankingDatasets';
import { topicEvidence } from '@/domain/topics/topicEvidence';
import { MAX_TOPIC_DEPTH, pathTo, type TopicMap } from '@/domain/topics/topicMap';
import { firstNameOf } from '@/domain/workspace/session';
import { formatRelativeTimeInline, pluralize } from '@/lib/format/formatters';
import { useActiveClient } from '../workspace/ActiveClientProvider';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import { TopicMindMap } from './components/TopicMindMap';
import { TopicNodePanel } from './components/TopicNodePanel';
import { useTopicMap } from './useTopicMap';
import styles from './TopicResearchScreen.module.scss';

/** Start from a topic, grow it into a map of what people search, and turn branches into content. */
export function TopicResearchScreen() {
  const client = useActiveClient();
  const { session, permissions } = useWorkspace();
  const canEdit = permissions.canEditClientData;
  const { showToast } = useToast();
  const topicMap = useTopicMap(client.id);
  const mapsQuery = useTopicMapsQuery(client.id);
  const { remove } = useTopicMapMutations(client.id);
  const { create: createContent } = useContentMutations(client.id, session.user.userId);
  const queryRows = useDatasetQuery(searchConsoleDataset, client.id).data?.value.breakdowns.find((breakdown) => breakdown.key === 'query')?.rows ?? [];
  const rankings = useDatasetQuery(rankingKeywordsDataset, client.id).data?.value.items ?? [];
  const content = useContentQuery(client.id).data ?? [];
  const [seed, setSeed] = useState('');
  const [deleting, setDeleting] = useState<TopicMap | null>(null);

  const { map, selectedId } = topicMap;
  const selected = map?.nodes.find((node) => node.id === selectedId) ?? null;

  const start = (event: FormEvent) => {
    event.preventDefault();
    if (seed.trim().length >= 2) void topicMap.explore(seed.trim());
  };

  const saveIdea = () => {
    if (!selected || !map) return;
    createContent.mutate(
      {
        title: selected.label,
        targetKeyword: selected.keyword,
        topic: map.seed,
        dueDate: null,
        ownerName: firstNameOf(session.user),
        source: 'From topic research',
      },
      { onSuccess: () => showToast(`“${selected.label}” added to Content ideas.`, { label: 'Open Content', href: routes.clientScreen(client, 'content') }) },
    );
  };

  return (
    <Page>
      <ScreenHero
        eyebrow="Topic research"
        context="AI topic maps · your own data on every branch"
        title={
          <>
            Map a topic the way <Accent>people search it.</Accent>
          </>
        }
        description="Type a topic or keyword. The AI branches it into the subtopics and searches people use, up to five levels deep. Save the branches you like as content ideas, or send one straight to the AI writer."
      >
        {canEdit ? (
          <form className={styles.seedForm} onSubmit={start}>
            <TextInput
              value={seed}
              onChange={(event) => setSeed(event.target.value)}
              placeholder="e.g. online therapy, insurance, kitchen remodel"
              aria-label="Topic or keyword"
              maxLength={120}
              className={styles.seedInput}
            />
            <Button type="submit" variant="primary" isBusy={topicMap.isExploring} disabled={seed.trim().length < 2}>
              ✦ Map this topic
            </Button>
          </form>
        ) : null}
      </ScreenHero>

      {map ? (
        <>
          <div className={styles.mapHeader}>
            <div className={styles.mapTitle}>
              <Text variant="label">{map.seed}</Text>
              <Text variant="caption">
                {pluralize(map.nodes.length, 'topic')} · click a topic for details · + expands with AI (up to {MAX_TOPIC_DEPTH + 1} levels)
              </Text>
            </div>
            <Button size="sm" onClick={topicMap.close}>
              All maps
            </Button>
          </div>
          <div className={styles.workspace}>
            <div className={styles.mapColumn}>
              <TopicMindMap
                nodes={map.nodes}
                collapsed={topicMap.collapsed}
                selectedId={selectedId}
                busyNodeId={topicMap.busyNodeId}
                canExpand={canEdit}
                onSelect={topicMap.setSelectedId}
                onExpand={(nodeId) => void topicMap.expand(nodeId)}
                onToggleCollapsed={topicMap.toggleCollapsed}
              />
            </div>
            {selected ? (
              <div className={styles.panelColumn}>
                <TopicNodePanel
                  client={client}
                  node={selected}
                  path={pathTo(map.nodes, selected.id)}
                  evidence={topicEvidence(selected.keyword, {
                    queryRows,
                    rankings,
                    content: content.map((item) => ({ title: item.title, targetKeyword: item.targetKeyword, stage: stageLabel(item.stage), slug: item.slug })),
                  })}
                  canEdit={canEdit}
                  canExpand={selected.depth < MAX_TOPIC_DEPTH && !map.nodes.some((node) => node.parentId === selected.id)}
                  isExpanding={topicMap.busyNodeId === selected.id}
                  isSaving={createContent.isPending}
                  onExpand={() => void topicMap.expand(selected.id)}
                  onSaveIdea={saveIdea}
                  onSelect={topicMap.setSelectedId}
                />
              </div>
            ) : null}
          </div>
        </>
      ) : (
        <Card>
          <CardHeader title="Saved maps" description="Maps save as they grow; open one to keep exploring." />
          {mapsQuery.data?.length ? (
            <ul className={styles.maps}>
              {mapsQuery.data.map((saved) => (
                <li key={saved.id} className={styles.savedMap}>
                  <button type="button" className={styles.openMap} onClick={() => topicMap.open(saved)}>
                    <span className={styles.mapSeed}>{saved.seed}</span>
                    <Text variant="caption">
                      {pluralize(saved.nodes.length, 'topic')} · {Math.max(...saved.nodes.map((node) => node.depth)) + 1} levels ·{' '}
                      {formatRelativeTimeInline(saved.updatedAt)}
                    </Text>
                  </button>
                  {canEdit ? (
                    <Button size="sm" variant="ghost" onClick={() => setDeleting(saved)} aria-label={`Delete the ${saved.seed} map`}>
                      Delete
                    </Button>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState message={mapsQuery.isPending ? 'Loading maps…' : 'No maps yet. Type a topic above to start one.'} />
          )}
        </Card>
      )}

      <ConfirmDialog
        isOpen={deleting !== null}
        title="Delete this map?"
        description={deleting ? `The “${deleting.seed}” map will be removed. Content ideas you saved from it stay on the Content board.` : undefined}
        confirmLabel="Delete map"
        tone="danger"
        isBusy={remove.isPending}
        onConfirm={() => deleting && remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) })}
        onCancel={() => setDeleting(null)}
      />
    </Page>
  );
}
