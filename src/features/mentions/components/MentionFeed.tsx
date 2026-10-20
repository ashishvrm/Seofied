'use client';

import { useState } from 'react';
import { Badge, Button, Card, CardHeader, FilterChips, SegmentedControl, Select, Text, useToast } from '@/components/ui';
import { useMentionMutations } from '@/data/hooks/useMentionQueries';
import { useOutreachMutations, useOutreachProspectsQuery } from '@/data/hooks/useOutreachQueries';
import {
  MENTION_SOURCE_INFO,
  MENTION_SOURCES,
  outreachDomainOf,
  type Mention,
  type MentionQuery,
  type MentionSource,
  type MentionStatus,
} from '@/domain/mentions/mention';
import { DEFAULT_MENTION_FILTER, filterMentions, statusCounts, type MentionFilter } from '@/domain/mentions/mentionFilter';
import { formatNumber, formatRelativeTimeInline, pluralize } from '@/lib/format/formatters';
import styles from './MentionFeed.module.scss';

const PAGE_SIZE = 25;
const LINK_REQUEST_CAMPAIGN = 'Unlinked mentions';

type MentionFeedProps = { clientId: string; clientName: string; mentions: readonly Mention[]; queries: readonly MentionQuery[]; canEdit: boolean };

/** The mentions themselves, filtered and triaged: open, request a link, mark handled or ignore. */
export function MentionFeed({ clientId, clientName, mentions, queries, canEdit }: MentionFeedProps) {
  const [filter, setFilter] = useState<MentionFilter>(DEFAULT_MENTION_FILTER);
  const [shown, setShown] = useState(PAGE_SIZE);
  const { setStatus } = useMentionMutations(clientId);
  const prospects = useOutreachProspectsQuery(clientId).data;
  const { addProspects } = useOutreachMutations(clientId);
  const { showToast } = useToast();

  const visible = filterMentions(mentions, filter);
  const counts = statusCounts(mentions, filter);
  const queryName = new Map(queries.map((query) => [query.id, query.name]));
  const update = (next: Partial<MentionFilter>) => {
    setFilter({ ...filter, ...next });
    setShown(PAGE_SIZE);
  };

  const changeStatus = (mention: Mention, status: MentionStatus, message: string) =>
    setStatus.mutate(
      { mentionIds: [mention.id], status },
      { onSuccess: () => showToast(message), onError: () => showToast('We couldn’t update the mention.') },
    );

  const requestLink = (mention: Mention) => {
    const domain = outreachDomainOf(mention);
    if (prospects?.some((prospect) => prospect.domain === domain)) {
      changeStatus(mention, 'handled', `${domain} is already on the outreach board. Marked handled.`);
      return;
    }
    addProspects.mutate(
      [
        {
          domain,
          contact: mention.author,
          authority: 0,
          campaignName: LINK_REQUEST_CAMPAIGN,
          lastActivity: `Mentioned ${clientName} without a link: “${(mention.title || mention.url).slice(0, 120)}”`,
        },
      ],
      {
        onSuccess: () => changeStatus(mention, 'handled', `${domain} added to the outreach board (Links). Draft the request there.`),
        onError: () => showToast('We couldn’t add it to the outreach board.'),
      },
    );
  };

  return (
    <Card padding="list" stacked={false}>
      <div className={styles.header}>
        <CardHeader title="Mentions" description="Newest first. Unlinked mentions are the best link requests: the author already knows you." />
        <div className={styles.filters}>
          <SegmentedControl
            label="Mention status"
            value={filter.status}
            onChange={(status) => update({ status })}
            options={[
              { value: 'new', label: `New ${formatNumber(counts.new)}` },
              { value: 'handled', label: `Handled ${formatNumber(counts.handled)}` },
              { value: 'ignored', label: `Ignored ${formatNumber(counts.ignored)}` },
              { value: 'all', label: `All ${formatNumber(counts.all)}` },
            ]}
          />
          <Select
            size="sm"
            aria-label="Source"
            value={filter.source}
            onChange={(source) => update({ source })}
            options={[
              { value: 'all' as const, label: 'All sources' },
              ...MENTION_SOURCES.map((source) => ({ value: source, label: MENTION_SOURCE_INFO[source].label })),
            ]}
          />
          <Select
            size="sm"
            aria-label="Link to the site"
            value={filter.link}
            onChange={(link) => update({ link })}
            options={[
              { value: 'all', label: 'Linked or not' },
              { value: 'unlinked', label: 'No link to the site' },
              { value: 'linked', label: 'Links to the site' },
            ]}
          />
        </div>
        {queries.length > 1 ? (
          <FilterChips
            label="Query"
            value={filter.queryId}
            onChange={(queryId) => update({ queryId })}
            options={[{ value: 'all', label: 'All queries' }, ...queries.map((query) => ({ value: query.id, label: query.name }))]}
          />
        ) : null}
      </div>
      {visible.length ? (
        <ul className={styles.list} aria-label="Mentions">
          {visible.slice(0, shown).map((mention) => (
            <MentionRow
              key={mention.id}
              mention={mention}
              queryName={queries.length > 1 ? (queryName.get(mention.queryId) ?? '') : ''}
              canEdit={canEdit}
              isRequesting={addProspects.isPending}
              onRequestLink={() => requestLink(mention)}
              onStatus={(status, message) => changeStatus(mention, status, message)}
            />
          ))}
        </ul>
      ) : (
        <Text variant="caption" className={styles.empty}>
          {mentions.length ? 'No mentions match these filters.' : 'No mentions yet. The first check runs within the hour and looks back a week.'}
        </Text>
      )}
      {visible.length > shown ? (
        <div className={styles.more}>
          <Button size="sm" onClick={() => setShown(shown + PAGE_SIZE)}>
            Show {Math.min(PAGE_SIZE, visible.length - shown)} more of {formatNumber(visible.length - shown)}
          </Button>
        </div>
      ) : null}
    </Card>
  );
}

type MentionRowProps = {
  mention: Mention;
  queryName: string;
  canEdit: boolean;
  isRequesting: boolean;
  onRequestLink: () => void;
  onStatus: (status: MentionStatus, message: string) => void;
};

function MentionRow({ mention, queryName, canEdit, isRequesting, onRequestLink, onStatus }: MentionRowProps) {
  const source: MentionSource = mention.source;
  const when = mention.publishedAt ?? mention.discoveredAt;
  const details = [mention.domain, mention.author, formatRelativeTimeInline(when), mention.reach ? pluralize(mention.reach, 'point') : '', queryName].filter(
    Boolean,
  );
  return (
    <li className={styles.row}>
      <div className={styles.meta}>
        <Badge color={MENTION_SOURCE_INFO[source].color}>{MENTION_SOURCE_INFO[source].label}</Badge>
        <span className={styles.details}>{details.join(' · ')}</span>
      </div>
      <a href={mention.url} target="_blank" rel="noreferrer noopener" className={styles.title}>
        {mention.title || mention.url}
      </a>
      {mention.snippet ? <p className={styles.snippet}>{mention.snippet}</p> : null}
      <div className={styles.footer}>
        <LinkStatus hasLink={mention.hasLink} />
        {canEdit ? (
          <span className={styles.actions}>
            {mention.hasLink === false && mention.status !== 'handled' ? (
              <Button size="sm" variant="primary" onClick={onRequestLink} isBusy={isRequesting}>
                Request a link
              </Button>
            ) : null}
            {mention.status === 'new' ? (
              <>
                <Button size="sm" onClick={() => onStatus('handled', 'Marked handled.')}>
                  Mark handled
                </Button>
                <Button size="sm" variant="ghost" onClick={() => onStatus('ignored', 'Ignored. Find it under Ignored.')}>
                  Ignore
                </Button>
              </>
            ) : (
              <Button size="sm" variant="ghost" onClick={() => onStatus('new', 'Moved back to New.')}>
                Move back to new
              </Button>
            )}
          </span>
        ) : null}
      </div>
    </li>
  );
}

function LinkStatus({ hasLink }: { hasLink: boolean | null }) {
  if (hasLink === true) return <span className={styles.linked}>Links to the site</span>;
  if (hasLink === false) return <span className={styles.unlinked}>No link to the site</span>;
  return <span className={styles.unknown}>Link not checked</span>;
}
