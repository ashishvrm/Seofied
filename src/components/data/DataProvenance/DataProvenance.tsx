import type { ProvenanceItem, ProvenanceState } from '@/domain/datasets/provenance';
import { formatRelativeTimeInline } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import styles from './DataProvenance.module.scss';

const STATE_LABELS: Record<ProvenanceState, string> = { live: 'Live', sample: 'Sample data', missing: 'Not connected' };

/** A compact strip saying where each part of a screen's data comes from and whether it's real yet. */
export function DataProvenance({ items, label = 'Data sources' }: { items: readonly ProvenanceItem[]; label?: string }) {
  return (
    <section className={styles.strip} aria-label={label}>
      <span className={styles.heading}>{label}</span>
      <ul className={styles.items}>
        {items.map((item) => (
          <li key={item.label} className={classNames(styles.item, styles[item.state])}>
            <span className={styles.dot} aria-hidden="true" />
            <span className={styles.text}>
              <span className={styles.label}>{item.label}</span>
              <span className={styles.source}>
                {item.source} · {STATE_LABELS[item.state]}
                {item.state === 'live' && item.refreshedAt ? `, synced ${formatRelativeTimeInline(item.refreshedAt)}` : ''}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
