'use client';

import { useState } from 'react';
import {
  Accent,
  Badge,
  Button,
  Card,
  CardHeader,
  Checkbox,
  ConfirmDialog,
  DialogForm,
  Field,
  FilterChips,
  FormError,
  Modal,
  NoticeBanner,
  Select,
  StatTile,
  StatTileRow,
  Switch,
  Text,
  TextInput,
} from '@/components/ui';
import {
  describePlatforms,
  describeTrigger,
  HUMAN_REVIEW_RATING,
  REPLY_ACTION_LABELS,
  REPLY_DELAY_LABELS,
  REVIEW_PLATFORMS,
  safeReplyAction,
  type NewReplyRule,
  type ReplyAction,
  type ReplyDelay,
  type ReplyRule,
} from '@/domain/businessProfiles/replyRules';
import { averageReplyHours, REPLY_TONE_LABELS, REPLY_TONES, replyRate, reviewState, type ReplyTone, type Review } from '@/domain/businessProfiles/reviews';
import { formatNumber } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import type { useBusinessProfileActions } from '../useBusinessProfileActions';
import styles from './AutoRepliesTab.module.scss';

type BusinessProfileActions = ReturnType<typeof useBusinessProfileActions>;

type AutoRepliesTabProps = {
  rules: readonly ReplyRule[];
  reviews: readonly Review[];
  canEdit: boolean;
  actions: BusinessProfileActions;
};

/** Rules that answer reviews on their own, checked top to bottom, with the numbers that show they work. */
export function AutoRepliesTab({ rules, reviews, canEdit, actions }: AutoRepliesTabProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [deleting, setDeleting] = useState<ReplyRule | null>(null);
  const replyHours = averageReplyHours(reviews);

  return (
    <>
      <StatTileRow>
        <StatTile label="Replied automatically" value={formatNumber(rules.reduce((sum, rule) => sum + rule.repliesSent, 0))} />
        <StatTile label="Drafts awaiting approval" value={reviews.filter((review) => reviewState(review) === 'awaiting_approval').length} />
        <StatTile label="Average reply time" value={replyHours === null ? '—' : `${replyHours.toFixed(1)} h`} />
        <StatTile label="Reviews with a reply" value={`${replyRate(reviews)}%`} />
      </StatTileRow>

      <Card>
        <CardHeader
          title="Reply rules · checked top to bottom"
          action={
            canEdit ? (
              <Button size="sm" variant="primary" onClick={() => setIsCreating(true)}>
                New rule +
              </Button>
            ) : undefined
          }
        />
        <ul className={styles.rules}>
          {rules.map((rule) => (
            <li key={rule.id} className={classNames(styles.rule, !rule.isEnabled && styles.paused)}>
              <Switch
                checked={rule.isEnabled}
                onChange={(isEnabled) => actions.setReplyRuleEnabled(rule.id, isEnabled)}
                ariaLabel={`Turn “${rule.name}” on or off`}
                disabled={!canEdit}
              />
              <span className={styles.ruleText}>
                <span className={styles.ruleName}>{rule.name}</span>
                <Text variant="caption">
                  {describeTrigger(rule)} on {describePlatforms(rule.platforms)} →{' '}
                  <Badge color={rule.action === 'post_automatically' ? 'success' : 'chart-4'}>{REPLY_ACTION_LABELS[rule.action]}</Badge> ·{' '}
                  {REPLY_TONE_LABELS[rule.tone]} tone · {REPLY_DELAY_LABELS[rule.delay]}
                </Text>
              </span>
              <Text variant="meta">{formatNumber(rule.repliesSent)} replies</Text>
              {canEdit ? (
                <Button size="sm" variant="ghost" onClick={() => setDeleting(rule)}>
                  Delete
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
        {rules.length === 0 ? <Text variant="caption">No rules yet. Every review waits for a person to reply.</Text> : null}
      </Card>

      <NoticeBanner lead="Safety:">
        Reviews of {HUMAN_REVIEW_RATING}★ and below never post without a person — Seofied drafts the reply and alerts the right teammate.
      </NoticeBanner>

      <ReplyRuleDialog
        isOpen={isCreating}
        isSaving={actions.isSaving.rule}
        onCreate={(rule) => actions.createReplyRule(rule, rules.length, { onDone: () => setIsCreating(false) })}
        onClose={() => setIsCreating(false)}
      />
      <ConfirmDialog
        isOpen={deleting !== null}
        title={
          <>
            Delete <Accent>{deleting?.name}</Accent>?
          </>
        }
        description="Reviews it would have answered will wait for a person or the next matching rule."
        confirmLabel="Delete rule"
        tone="danger"
        onConfirm={() => {
          if (deleting) actions.deleteReplyRule(deleting.id);
          setDeleting(null);
        }}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}

type ReplyRuleDialogProps = { isOpen: boolean; isSaving: boolean; onCreate: (rule: NewReplyRule) => void; onClose: () => void };

function ReplyRuleDialog({ isOpen, onClose, ...formProps }: ReplyRuleDialogProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} label="New reply rule" width="md">
      {isOpen ? <ReplyRuleForm onClose={onClose} {...formProps} /> : null}
    </Modal>
  );
}

const ACTIONS = Object.keys(REPLY_ACTION_LABELS) as ReplyAction[];
const DELAYS = Object.keys(REPLY_DELAY_LABELS) as ReplyDelay[];

function ReplyRuleForm({ isSaving, onCreate, onClose }: Omit<ReplyRuleDialogProps, 'isOpen'>) {
  const [name, setName] = useState('');
  const [starRatings, setStarRatings] = useState<number[]>([5]);
  const [keywords, setKeywords] = useState('');
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [action, setAction] = useState<ReplyAction>('post_automatically');
  const [tone, setTone] = useState<ReplyTone>('warm');
  const [delay, setDelay] = useState<ReplyDelay>('two_hours');
  const [error, setError] = useState('');
  const effectiveAction = safeReplyAction({ starRatings, action });

  const toggle = <TValue,>(values: TValue[], value: TValue, isOn: boolean) => (isOn ? [...values, value] : values.filter((existing) => existing !== value));

  const submit = () => {
    if (!name.trim()) return setError('Name the rule so the team knows what it does.');
    if (!starRatings.length) return setError('Pick at least one star rating.');
    onCreate({
      name: name.trim(),
      starRatings: [...starRatings].sort((first, second) => second - first),
      keywords: keywords
        .split(',')
        .map((keyword) => keyword.trim())
        .filter(Boolean),
      platforms,
      action,
      tone,
      delay,
    });
  };

  return (
    <DialogForm
      title={
        <>
          New reply <Accent>rule</Accent>
        </>
      }
      description="When a review matches, Seofied writes a reply in your tone and posts it or sends it for approval."
      onSubmit={submit}
      actions={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" isBusy={isSaving}>
            Add rule
          </Button>
        </>
      }
    >
      <Field label="Rule name">
        <TextInput appearance="pill" value={name} onChange={(event) => setName(event.target.value)} placeholder="Thank 5-star reviews" />
      </Field>
      <div className={styles.formSection}>
        <Text variant="label">When the rating is</Text>
        <div className={styles.checks}>
          {[5, 4, 3, 2, 1].map((stars) => (
            <label key={stars} className={styles.check}>
              <Checkbox checked={starRatings.includes(stars)} onChange={(isOn) => setStarRatings(toggle(starRatings, stars, isOn))} label={`${stars} stars`} />
              {stars}★
            </label>
          ))}
        </div>
      </div>
      <Field label="…and it mentions (optional, comma-separated)">
        <TextInput appearance="pill" value={keywords} onChange={(event) => setKeywords(event.target.value)} placeholder="wait, appointment" />
      </Field>
      <div className={styles.formSection}>
        <Text variant="label">On (leave empty for every platform)</Text>
        <div className={styles.checks}>
          {REVIEW_PLATFORMS.map((platform) => (
            <label key={platform} className={styles.check}>
              <Checkbox checked={platforms.includes(platform)} onChange={(isOn) => setPlatforms(toggle(platforms, platform, isOn))} label={platform} />
              {platform}
            </label>
          ))}
        </div>
      </div>
      <Field label="Then">
        <Select options={ACTIONS.map((value) => ({ value, label: REPLY_ACTION_LABELS[value] }))} value={action} onChange={setAction} />
      </Field>
      {effectiveAction !== action ? (
        <Text variant="caption">Because this rule covers {HUMAN_REVIEW_RATING}★ or lower, replies are drafted for approval instead of posted.</Text>
      ) : null}
      <div className={styles.formSection}>
        <Text variant="label">Tone</Text>
        <FilterChips label="Tone" options={REPLY_TONES.map((value) => ({ value, label: REPLY_TONE_LABELS[value] }))} value={tone} onChange={setTone} />
      </div>
      <Field label="Timing">
        <Select options={DELAYS.map((value) => ({ value, label: REPLY_DELAY_LABELS[value] }))} value={delay} onChange={setDelay} />
      </Field>
      <FormError>{error}</FormError>
    </DialogForm>
  );
}
