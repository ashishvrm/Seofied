'use client';

import { useState } from 'react';
import { Button, Card, Text } from '@/components/ui';
import { SOCIAL_NETWORK_INFO } from '@/domain/social/socialNetworks';
import { calendarDate, monthGrid, sameLocalDay, SOCIAL_POST_STATUS_INFO, type SocialAccount, type SocialPost } from '@/domain/social/socialPost';
import { cssVariables } from '@/lib/ui/cssVariables';
import { classNames } from '@/lib/ui/classNames';
import { paletteColorValue } from '@/lib/ui/paletteColor';
import styles from './SocialCalendar.module.scss';

const MONTH = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });
const TIME = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' });
const DAY = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const SHOWN_PER_DAY = 3;

type SocialCalendarProps = {
  posts: readonly SocialPost[];
  accounts: readonly SocialAccount[];
  canEdit: boolean;
  onOpenPost: (post: SocialPost) => void;
  onNewPost: (day: Date) => void;
};

/** A month of posts by the day they go out (local time); click a post to open it, an empty day to write one. */
export function SocialCalendar({ posts, accounts, canEdit, onOpenPost, onNewPost }: SocialCalendarProps) {
  const [today] = useState(() => new Date());
  const [month, setMonth] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const weeks = monthGrid(month.year, month.month);
  const shift = (step: number) => {
    const next = new Date(month.year, month.month + step, 1);
    setMonth({ year: next.getFullYear(), month: next.getMonth() });
  };
  const networksOf = (post: SocialPost) =>
    [...new Set(post.targets.map((target) => accounts.find((account) => account.id === target.accountId)?.network).filter((network) => network !== undefined))]
      .map((network) => SOCIAL_NETWORK_INFO[network].label)
      .join(', ');

  return (
    <Card padding="compact">
      <div className={styles.toolbar}>
        <Text variant="lead">{MONTH.format(new Date(month.year, month.month, 1))}</Text>
        <span className={styles.navigation}>
          <Button size="sm" variant="ghost" onClick={() => shift(-1)} aria-label="Previous month">
            ←
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setMonth({ year: today.getFullYear(), month: today.getMonth() })}>
            Today
          </Button>
          <Button size="sm" variant="ghost" onClick={() => shift(1)} aria-label="Next month">
            →
          </Button>
        </span>
      </div>
      <div className={styles.grid} role="grid" aria-label="Posts by day">
        <div className={styles.weekdays} role="row">
          {WEEKDAYS.map((weekday) => (
            <span key={weekday} className={styles.weekday} role="columnheader">
              {weekday}
            </span>
          ))}
        </div>
        {weeks.map((week) => (
          <div key={week[0].toISOString()} className={styles.week} role="row">
            {week.map((day) => {
              const dayPosts = posts
                .filter((post) => sameLocalDay(calendarDate(post), day))
                .sort((a, b) => calendarDate(a).getTime() - calendarDate(b).getTime());
              const isPast = day < new Date(today.getFullYear(), today.getMonth(), today.getDate());
              return (
                <div
                  key={day.toISOString()}
                  role="gridcell"
                  aria-label={`${DAY.format(day)}: ${dayPosts.length ? `${dayPosts.length} posts` : 'no posts'}`}
                  className={classNames(styles.day, day.getMonth() !== month.month && styles.otherMonth, sameLocalDay(day, today) && styles.today)}
                >
                  <span className={styles.dayHeader}>
                    <span className={styles.dayNumber}>{day.getDate()}</span>
                    {canEdit && !isPast ? (
                      <button type="button" className={styles.add} onClick={() => onNewPost(day)} aria-label={`New post on ${DAY.format(day)}`}>
                        +
                      </button>
                    ) : null}
                  </span>
                  {dayPosts.slice(0, SHOWN_PER_DAY).map((post) => (
                    <button
                      key={post.id}
                      type="button"
                      className={styles.post}
                      style={cssVariables({ '--status-color': paletteColorValue(SOCIAL_POST_STATUS_INFO[post.status].color) })}
                      onClick={() => onOpenPost(post)}
                      title={`${SOCIAL_POST_STATUS_INFO[post.status].label} · ${networksOf(post)}`}
                    >
                      <span className={styles.postTime}>{TIME.format(calendarDate(post))}</span>
                      <span className={styles.postTitle}>{post.title || post.targets[0]?.body || 'Untitled post'}</span>
                    </button>
                  ))}
                  {dayPosts.length > SHOWN_PER_DAY ? <span className={styles.more}>+{dayPosts.length - SHOWN_PER_DAY} more</span> : null}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </Card>
  );
}
