'use client';

import { useState } from 'react';
import { Badge, Button, Card, CardHeader, CardRow, EmptyState, Field, FilterChips, FormError, Select, Text, TextArea, TextInput } from '@/components/ui';
import {
  CALL_TO_ACTION_LABELS,
  CALLS_TO_ACTION,
  POST_BODY_LIMIT,
  POST_STATUS_INFO,
  POST_TYPE_INFO,
  POST_TYPES,
  postTitleFrom,
  type BusinessPost,
  type PostCallToAction,
  type PostType,
} from '@/domain/businessProfiles/businessPosts';
import type { BusinessLocation } from '@/domain/citations/citations';
import { formatCompact, formatDateTime, toCalendarDate } from '@/lib/format/formatters';
import type { useBusinessProfileActions } from '../useBusinessProfileActions';
import styles from './PostsTab.module.scss';

type BusinessProfileActions = ReturnType<typeof useBusinessProfileActions>;

const ALL_LOCATIONS = 'all';

type PostsTabProps = {
  posts: readonly BusinessPost[];
  locations: readonly BusinessLocation[];
  locationName: (locationId: string | null) => string;
  canEdit: boolean;
  actions: BusinessProfileActions;
};

/** Writes and schedules updates, offers and events, and lists what's scheduled and published. */
export function PostsTab({ posts, locations, locationName, canEdit, actions }: PostsTabProps) {
  return (
    <CardRow align="start">
      {canEdit ? <PostComposer locations={locations} actions={actions} /> : null}
      <Card grow={1.2} basis={380}>
        <CardHeader title="Scheduled & published" />
        {posts.length ? (
          <ul className={styles.posts}>
            {posts.map((post) => (
              <li key={post.id} className={styles.post}>
                <span className={styles.badges}>
                  <Badge color={POST_TYPE_INFO[post.type].color}>{POST_TYPE_INFO[post.type].label}</Badge>
                  <Badge color={POST_STATUS_INFO[post.status].color}>{POST_STATUS_INFO[post.status].label}</Badge>
                </span>
                <span className={styles.postTitle}>{post.title}</span>
                <span className={styles.postFooter}>
                  <Text variant="meta">
                    {post.locationId ? locationName(post.locationId) : 'All locations'} · {postTiming(post)}
                    {post.views !== null ? ` · ${formatCompact(post.views)} views · ${post.clicks ?? 0} clicks` : ''}
                  </Text>
                  {canEdit && post.status !== 'published' ? (
                    <Button size="sm" variant="ghost" onClick={() => actions.deletePost(post.id)}>
                      Delete
                    </Button>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState message="No posts yet. Posts keep profiles fresh and show up in Search and Maps." />
        )}
      </Card>
    </CardRow>
  );
}

function postTiming(post: BusinessPost): string {
  if (post.status === 'published' && post.publishedAt) return `Published ${formatDateTime(post.publishedAt)}`;
  if (post.status === 'scheduled' && post.scheduledFor) return formatDateTime(post.scheduledFor);
  return 'Draft';
}

/** Tomorrow at 9:00 local time, as a datetime-local value. */
function tomorrowMorning(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return `${toCalendarDate(tomorrow)}T09:00`;
}

function PostComposer({ locations, actions }: { locations: readonly BusinessLocation[]; actions: BusinessProfileActions }) {
  const [type, setType] = useState<PostType>('update');
  const [body, setBody] = useState('');
  const [callToAction, setCallToAction] = useState<PostCallToAction>('book');
  const [locationChoice, setLocationChoice] = useState(ALL_LOCATIONS);
  const [publishAt, setPublishAt] = useState(tomorrowMorning);
  const [isWriting, setIsWriting] = useState(false);
  const [error, setError] = useState('');
  const locationId = locationChoice === ALL_LOCATIONS ? null : locationChoice;

  const writeForMe = async () => {
    setIsWriting(true);
    const text = await actions.write({ kind: 'post', postType: type, callToAction, locationId, brief: body.trim() });
    setIsWriting(false);
    if (text) setBody(text);
  };

  const save = (status: 'draft' | 'scheduled') => {
    if (!body.trim()) return setError('Write the post, or let the AI draft it.');
    const scheduledFor = status === 'scheduled' ? new Date(publishAt) : null;
    if (scheduledFor && (Number.isNaN(scheduledFor.getTime()) || scheduledFor.getTime() < Date.now())) return setError('Pick a time in the future.');
    setError('');
    actions.savePost(
      { title: postTitleFrom(body), body, type, callToAction, locationId, status, scheduledFor: scheduledFor?.toISOString() ?? null },
      { onDone: () => setBody('') },
    );
  };

  return (
    <Card grow={1} basis={380}>
      <CardHeader title="New post" />
      <FilterChips label="Post type" options={POST_TYPES.map((value) => ({ value, label: POST_TYPE_INFO[value].label }))} value={type} onChange={setType} />
      <Field label="Post" hint={`${body.length} / ${POST_BODY_LIMIT} · write a few words and “Write for me” turns them into a post`}>
        <TextArea
          value={body}
          maxLength={POST_BODY_LIMIT}
          onChange={(event) => setBody(event.target.value)}
          rows={5}
          placeholder="Same-day appointments now open in Brooklyn…"
        />
      </Field>
      <Button size="sm" className={styles.inlineAction} onClick={() => void writeForMe()} isBusy={isWriting}>
        ✦ Write for me
      </Button>
      <Text variant="label">Button</Text>
      <FilterChips
        label="Button"
        options={CALLS_TO_ACTION.map((value) => ({ value, label: CALL_TO_ACTION_LABELS[value] }))}
        value={callToAction}
        onChange={setCallToAction}
      />
      <div className={styles.fields}>
        <Field label="Post to">
          <Select
            options={[{ value: ALL_LOCATIONS, label: 'All locations' }, ...locations.map((location) => ({ value: location.id, label: location.name }))]}
            value={locationChoice}
            onChange={setLocationChoice}
          />
        </Field>
        <Field label="Publish at">
          <TextInput appearance="pill" type="datetime-local" value={publishAt} onChange={(event) => setPublishAt(event.target.value)} />
        </Field>
      </div>
      <FormError>{error}</FormError>
      <div className={styles.actions}>
        <Button size="sm" onClick={() => save('draft')} disabled={actions.isSaving.post}>
          Save draft
        </Button>
        <Button size="sm" variant="primary" onClick={() => save('scheduled')} isBusy={actions.isSaving.post}>
          Schedule post
        </Button>
      </div>
    </Card>
  );
}
