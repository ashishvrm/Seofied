import { Card, CardHeader, Text } from '@/components/ui';
import { classNames } from '@/lib/ui/classNames';
import styles from './ServerLogs.module.scss';

export type RankedPath = { path: string; detail: string; status?: number };

type RankedPathListProps = { title: string; description: string; paths: readonly RankedPath[]; emptyMessage: string; footnote?: string };

/** A titled list of URL paths with a figure each (most crawled, errors, not crawled…). */
export function RankedPathList({ title, description, paths, emptyMessage, footnote }: RankedPathListProps) {
  return (
    <Card grow={1} basis={320}>
      <CardHeader title={title} description={description} />
      <PathRows label={title} paths={paths} emptyMessage={emptyMessage} />
      {footnote ? <Text variant="caption">{footnote}</Text> : null}
    </Card>
  );
}

export function PathRows({ label, paths, emptyMessage }: { label: string; paths: readonly RankedPath[]; emptyMessage: string }) {
  if (!paths.length) return <Text variant="caption">{emptyMessage}</Text>;
  return (
    <ul className={styles.pathList} aria-label={label}>
      {paths.map((entry) => (
        <li key={entry.path} className={styles.pathRow}>
          <span className={styles.path} title={entry.path}>
            {entry.path}
          </span>
          <span className={classNames(styles.pathDetail, entry.status !== undefined && entry.status >= 400 && styles.bad)}>{entry.detail}</span>
        </li>
      ))}
    </ul>
  );
}
