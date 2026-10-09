'use client';

import Link from 'next/link';
import { Avatar, StatusDot } from '@/components/ui';
import { routes, type ClientLinkTarget } from '@/domain/navigation/routes';
import { isClientScreen } from '@/domain/navigation/screens';
import { areaColor, areaLabel, isDone, priorityColor, priorityLabel, type Task } from '@/domain/tasks/task';
import { formatShortDate, daysFromToday } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import { cssVariables } from '@/lib/ui/cssVariables';
import { paletteColorValue } from '@/lib/ui/paletteColor';
import styles from './TaskRow.module.scss';

function dueLabel(dueDate: string | null): string {
  if (!dueDate) return 'No date';
  const days = daysFromToday(dueDate);
  if (days === 0) return 'Today';
  if (days < 0) return `${formatShortDate(dueDate)} (overdue)`;
  return formatShortDate(dueDate);
}

type TaskRowProps = { task: Task; client: ClientLinkTarget; canEdit: boolean; onToggle: (task: Task) => void };

/** One task: completion toggle, title, area (links to that screen), priority, due date and owner. */
export function TaskRow({ task, client, canEdit, onToggle }: TaskRowProps) {
  const done = isDone(task);
  return (
    <div className={classNames(styles.row, done && styles.done)}>
      <button
        type="button"
        className={classNames(styles.check, done && styles.checked)}
        onClick={() => onToggle(task)}
        disabled={!canEdit}
        aria-pressed={done}
        aria-label={done ? `Mark “${task.title}” as not done` : `Mark “${task.title}” as done`}
      >
        {done ? '✓' : ''}
      </button>
      <span className={styles.body}>
        <span className={styles.title}>{task.title}</span>
        <span className={styles.meta}>
          {isClientScreen(task.area) ? (
            <Link
              href={routes.clientScreen(client, task.area)}
              className={styles.area}
              style={cssVariables({ '--area-color': paletteColorValue(areaColor(task.area)) })}
            >
              <StatusDot color={areaColor(task.area)} size="sm" />
              {areaLabel(task.area)}
            </Link>
          ) : null}
          <span className={styles.priority}>
            <StatusDot color={priorityColor(task.priority)} size="sm" />
            {priorityLabel(task.priority)}
          </span>
          <span className={styles.due}>Due {dueLabel(task.dueDate)}</span>
        </span>
      </span>
      <Avatar name={task.assigneeName || 'Unassigned'} size="sm" />
    </div>
  );
}
