'use client';

import { useState } from 'react';
import { TrendChart } from '@/components/charts';
import { Badge, Button, Card, CardHeader, EmptyState, FilterChips, ProgressBar, Text, TextArea } from '@/components/ui';
import {
  LOW_RATING,
  matchesReviewFilter,
  ratingDistribution,
  REPLY_TONE_LABELS,
  REPLY_TONES,
  REVIEW_FILTER_LABELS,
  REVIEW_FILTERS,
  reviewState,
  starsLabel,
  type ReplyTone,
  type Review,
  type ReviewFilter,
} from '@/domain/businessProfiles/reviews';
import { formatRelativeTime } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import type { useBusinessProfileActions } from '../useBusinessProfileActions';
import styles from './ReviewsTab.module.scss';

type BusinessProfileActions = ReturnType<typeof useBusinessProfileActions>;
type RatingTrend = { months: readonly string[]; ratings: readonly number[] };

const STATE_BADGES = {
  replied: { label: 'Replied', color: 'success' },
  awaiting_approval: { label: 'Awaiting approval', color: 'chart-4' },
  needs_reply: { label: 'Needs reply', color: 'danger' },
} as const;

type ReviewsTabProps = {
  reviews: readonly Review[];
  locationName: (locationId: string | null) => string;
  ratingTrend: RatingTrend | undefined;
  canEdit: boolean;
  canApprove: boolean;
  actions: BusinessProfileActions;
};

/** Every review with its status, an AI-drafted reply in the chosen tone, and the rating mix. */
export function ReviewsTab({ reviews, locationName, ratingTrend, canEdit, canApprove, actions }: ReviewsTabProps) {
  const [filter, setFilter] = useState<ReviewFilter>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const visible = reviews.filter((review) => matchesReviewFilter(review, filter));
  const selected = visible.find((review) => review.id === selectedId) ?? visible[0];

  return (
    <>
      <FilterChips
        label="Review filter"
        options={REVIEW_FILTERS.map((value) => ({
          value,
          label: REVIEW_FILTER_LABELS[value],
          count: reviews.filter((review) => matchesReviewFilter(review, value)).length,
        }))}
        value={filter}
        onChange={setFilter}
      />
      <div className={styles.layout}>
        <Card padding="list" stacked={false}>
          {visible.length ? (
            <ul className={styles.list}>
              {visible.map((review) => (
                <li key={review.id}>
                  <button
                    type="button"
                    className={classNames(styles.review, review.id === selected?.id && styles.selected)}
                    aria-pressed={review.id === selected?.id}
                    onClick={() => setSelectedId(review.id)}
                  >
                    <span className={styles.reviewHeader}>
                      <span className={classNames(styles.stars, review.rating <= LOW_RATING && styles.lowStars)} aria-label={`${review.rating} stars`}>
                        {starsLabel(review.rating)}
                      </span>
                      <span className={styles.author}>{review.authorName}</span>
                      <Badge color={STATE_BADGES[reviewState(review)].color}>{STATE_BADGES[reviewState(review)].label}</Badge>
                    </span>
                    <span className={styles.excerpt}>{review.body}</span>
                    <Text variant="meta">
                      {review.platform} · {locationName(review.locationId)} · {formatRelativeTime(review.postedAt)}
                    </Text>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState message="No reviews match this filter." />
          )}
        </Card>

        <div className={styles.side}>
          {selected ? (
            <ReviewDetail
              key={selected.id}
              review={selected}
              locationName={locationName(selected.locationId)}
              canEdit={canEdit}
              canApprove={canApprove}
              actions={actions}
            />
          ) : null}
          <RatingBreakdown reviews={reviews} ratingTrend={ratingTrend} />
        </div>
      </div>
    </>
  );
}

type ReviewDetailProps = { review: Review; locationName: string; canEdit: boolean; canApprove: boolean; actions: BusinessProfileActions };

function ReviewDetail({ review, locationName, canEdit, canApprove, actions }: ReviewDetailProps) {
  const state = reviewState(review);
  const [tone, setTone] = useState<ReplyTone>('warm');
  const [text, setText] = useState(review.draftReply ?? '');
  const [isWriting, setIsWriting] = useState(false);
  const needsApproval = review.rating <= LOW_RATING && !canApprove;

  const draftWithAi = async () => {
    setIsWriting(true);
    const draft = await actions.write({ kind: 'review_reply', reviewId: review.id, tone });
    setIsWriting(false);
    if (draft) setText(draft);
  };

  return (
    <Card>
      <span className={classNames(styles.stars, review.rating <= LOW_RATING && styles.lowStars)} aria-label={`${review.rating} stars`}>
        {starsLabel(review.rating)}
      </span>
      <CardHeader title={review.authorName} description={`${review.platform} · ${locationName} · ${formatRelativeTime(review.postedAt)}`} />
      <p className={styles.body}>{review.body}</p>

      {state === 'replied' ? (
        <div className={styles.reply}>
          <Text variant="label">Your reply</Text>
          <p className={styles.body}>{review.replyText}</p>
        </div>
      ) : null}

      {state !== 'replied' && canEdit ? (
        <>
          <div className={styles.composerHeader}>
            <Text variant="label">{state === 'awaiting_approval' ? 'Draft awaiting approval' : 'Reply'}</Text>
            <FilterChips
              label="Reply tone"
              options={REPLY_TONES.map((value) => ({ value, label: REPLY_TONE_LABELS[value] }))}
              value={tone}
              onChange={setTone}
            />
          </div>
          <TextArea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={5}
            placeholder="Write a reply, or let the AI draft one."
            aria-label="Reply"
          />
          <div className={styles.actions}>
            <Button size="sm" onClick={() => void draftWithAi()} isBusy={isWriting}>
              ✦ {text ? 'Redraft' : 'Draft reply'}
            </Button>
            <span className={styles.submit}>
              {needsApproval || state === 'needs_reply' ? (
                <Button
                  size="sm"
                  variant={needsApproval ? 'primary' : 'secondary'}
                  disabled={!text.trim() || state === 'awaiting_approval'}
                  isBusy={actions.isSaving.reply}
                  onClick={() => actions.sendForApproval(review, text)}
                >
                  {state === 'awaiting_approval' ? 'Waiting for approval' : 'Send for approval'}
                </Button>
              ) : null}
              {!needsApproval ? (
                <Button size="sm" variant="primary" disabled={!text.trim()} isBusy={actions.isSaving.reply} onClick={() => actions.postReply(review, text)}>
                  {state === 'awaiting_approval' ? 'Approve & post' : 'Post reply'}
                </Button>
              ) : null}
            </span>
          </div>
          {needsApproval ? <Text variant="caption">Replies to {LOW_RATING}★ and lower need a strategist or admin to approve them.</Text> : null}
        </>
      ) : null}
    </Card>
  );
}

function RatingBreakdown({ reviews, ratingTrend }: { reviews: readonly Review[]; ratingTrend: RatingTrend | undefined }) {
  return (
    <Card>
      <CardHeader title="Rating breakdown" description={`From the ${reviews.length} most recent reviews`} />
      <ul className={styles.distribution}>
        {ratingDistribution(reviews).map(({ stars, share }) => (
          <li key={stars} className={styles.distributionRow}>
            <span>{stars} ★</span>
            <ProgressBar value={share} color={stars > LOW_RATING ? 'chart-4' : 'chart-5'} thickness="thin" label={`${stars} star share`} />
            <span className={styles.share}>{share}%</span>
          </li>
        ))}
      </ul>
      {ratingTrend ? (
        <>
          <Text variant="label">Average rating · 12 months</Text>
          <TrendChart
            series={[{ name: 'Average rating', color: 'chart-4', values: ratingTrend.ratings, filled: true }]}
            labels={ratingTrend.months}
            minimum={Math.floor(Math.min(...ratingTrend.ratings) * 10) / 10 - 0.1}
            maximum={Math.ceil(Math.max(...ratingTrend.ratings) * 10) / 10 + 0.1}
            height={170}
            showLegend={false}
          />
        </>
      ) : null}
    </Card>
  );
}
