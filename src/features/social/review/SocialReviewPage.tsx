'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Accent, BrandMark, Button, Card, Field, FormError, LoadingState, Text, TextArea, TextInput } from '@/components/ui';
import { socialReviewSchema, type ReviewDecision, type SocialReview } from '@/domain/social/socialReview';
import { formatDateTime } from '@/lib/format/formatters';
import { clientLogger } from '@/lib/logging/ClientLogger';
import { getBrowserSupabase } from '@/lib/supabase/browserSupabase';
import { PostPreview } from '../components/PostPreview';
import styles from './SocialReviewPage.module.scss';

async function fetchReview(token: string): Promise<SocialReview | null> {
  const { data, error } = await getBrowserSupabase().rpc('social_review', { p_token: token });
  if (error) {
    clientLogger.warn('A social review could not be loaded', { reason: error.message });
    throw new Error('Review unavailable');
  }
  if (data === null) return null;
  return socialReviewSchema.parse(data);
}

async function submitDecision(token: string, decision: ReviewDecision, name: string, comment: string): Promise<string> {
  const { data, error } = await getBrowserSupabase().rpc('social_review_decide', { p_token: token, p_decision: decision, p_name: name, p_comment: comment });
  if (error) throw new Error(error.message);
  return String(data);
}

/** A post the agency sent for approval: the client reads each account's version and approves it or asks for changes. */
export function SocialReviewPage({ token }: { token: string }) {
  const query = useQuery({ queryKey: ['socialReview', token], queryFn: () => fetchReview(token), retry: false, staleTime: Infinity });
  const [name, setName] = useState('');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const decide = useMutation({ mutationFn: (decision: ReviewDecision) => submitDecision(token, decision, name.trim(), comment.trim()) });

  if (query.isPending) return <LoadingState fullScreen message="Opening the post…" />;
  if (query.isError || !query.data) return <Notice title="This link isn’t available" detail="It may have expired. Ask whoever sent it for a new one." />;
  const review = query.data;

  const submit = (decision: ReviewDecision) => {
    if (!name.trim()) return setError('Add your name so the team knows who reviewed it.');
    if (decision === 'request_changes' && !comment.trim()) return setError('Say what you’d like changed.');
    setError('');
    decide.mutate(decision, { onError: (thrown) => setError(thrown instanceof Error ? thrown.message : 'That didn’t go through. Please try again.') });
  };

  if (decide.isSuccess)
    return (
      <Notice
        title={decide.data === 'approved' ? 'Thanks — approved' : 'Thanks — we’ll make the changes'}
        detail={`${review.agencyName} has been told${decide.data === 'approved' ? ' and will schedule the post.' : ' what you’d like changed.'}`}
      />
    );

  const isOpen = review.status === 'in_review';
  return (
    <main className={styles.page}>
      <div className={styles.content}>
        <header className={styles.header}>
          <BrandMark />
          <Text variant="caption">From {review.agencyName}</Text>
          <h1 className={styles.title}>
            A post for <Accent>{review.clientName}</Accent>
          </h1>
          <Text variant="caption">
            {review.scheduledAt ? `Planned for ${formatDateTime(review.scheduledAt)}. ` : ''}Here’s how it will look on each account.
          </Text>
        </header>
        <div className={styles.previews}>
          {review.targets.map((target) => (
            <PostPreview key={`${target.network}-${target.accountName}`} {...target} />
          ))}
        </div>
        {isOpen ? (
          <Card>
            <form className={styles.decision} onSubmit={(event) => event.preventDefault()}>
              <Field label="Your name">
                <TextInput value={name} onChange={(event) => setName(event.target.value)} maxLength={120} autoComplete="name" />
              </Field>
              <Field label="Comments (needed when you ask for changes)">
                <TextArea value={comment} onChange={(event) => setComment(event.target.value)} rows={3} maxLength={1000} />
              </Field>
              <FormError>{error}</FormError>
              <div className={styles.actions}>
                <Button
                  onClick={() => submit('request_changes')}
                  isBusy={decide.isPending && decide.variables === 'request_changes'}
                  disabled={decide.isPending}
                >
                  Ask for changes
                </Button>
                <Button
                  variant="primary"
                  onClick={() => submit('approve')}
                  isBusy={decide.isPending && decide.variables === 'approve'}
                  disabled={decide.isPending}
                >
                  Approve
                </Button>
              </div>
            </form>
          </Card>
        ) : (
          <Card>
            <Text>
              {review.reviewedBy
                ? `${review.reviewedBy} has already ${review.status === 'changes_requested' ? 'asked for changes' : 'reviewed this post'}.`
                : 'This post is no longer waiting for review.'}
            </Text>
          </Card>
        )}
      </div>
    </main>
  );
}

function Notice({ title, detail }: { title: string; detail: string }) {
  return (
    <main className={styles.page}>
      <Card className={styles.notice}>
        <BrandMark />
        <h1 className={styles.title}>{title}</h1>
        <Text variant="caption">{detail}</Text>
      </Card>
    </main>
  );
}
