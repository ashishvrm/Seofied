'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { useHorizontalOverflow } from '@/lib/hooks/useHorizontalOverflow';
import { classNames } from '@/lib/ui/classNames';
import { cssVariables } from '@/lib/ui/cssVariables';
import styles from './DataTable.module.scss';

export type DataTableColumn<TRow> = {
  key: string;
  /** Column heading; leave empty for icon columns (give `label` for screen readers). */
  header: ReactNode;
  label?: string;
  /** CSS grid track, e.g. "minmax(200px, 2fr)" or "90px". */
  width: string;
  align?: 'start' | 'end';
  render: (row: TRow) => ReactNode;
};

type DataTableProps<TRow> = {
  label: string;
  columns: readonly DataTableColumn<TRow>[];
  rows: readonly TRow[];
  rowKey: (row: TRow) => string;
  /** Rows become buttons that select a row… */
  onSelectRow?: (row: TRow) => void;
  selectedRowKey?: string | null;
  /** …or links to another page. */
  rowHref?: (row: TRow) => string;
  /** Below this width the table scrolls sideways instead of squeezing columns. */
  minWidth?: number;
  emptyMessage?: string;
};

/** The design's list-style table: a soft header, hairline rows, optional selection or links. */
export function DataTable<TRow>({
  label,
  columns,
  rows,
  rowKey,
  onSelectRow,
  selectedRowKey,
  rowHref,
  minWidth = 720,
  emptyMessage = 'Nothing to show.',
}: DataTableProps<TRow>) {
  const [scrollerRef, isScrollable] = useHorizontalOverflow<HTMLDivElement>();
  const layout = cssVariables({ '--table-columns': columns.map((column) => column.width).join(' '), '--table-min-width': `${minWidth}px` });
  const cells = (row: TRow) =>
    columns.map((column) => (
      <span key={column.key} role="cell" className={classNames(styles.cell, column.align === 'end' && styles.end)}>
        {column.render(row)}
      </span>
    ));

  return (
    <div
      ref={scrollerRef}
      className={styles.scroller}
      // A table wider than its card scrolls sideways; keyboard users need to reach that scroll.
      {...(isScrollable ? { tabIndex: 0, role: 'region', 'aria-label': `${label} (scrolls sideways)` } : {})}
    >
      <div className={styles.table} role="table" aria-label={label} style={layout}>
        <div className={classNames(styles.row, styles.header)} role="row">
          {columns.map((column) => (
            <span key={column.key} role="columnheader" aria-label={column.label} className={classNames(styles.cell, column.align === 'end' && styles.end)}>
              {column.header}
            </span>
          ))}
        </div>
        {rows.length === 0 ? <p className={styles.empty}>{emptyMessage}</p> : null}
        {rows.map((row) => {
          const key = rowKey(row);
          const className = classNames(styles.row, styles.body, (onSelectRow || rowHref) && styles.interactive, key === selectedRowKey && styles.selected);
          if (rowHref) {
            return (
              <Link key={key} href={rowHref(row)} className={className} role="row">
                {cells(row)}
              </Link>
            );
          }
          if (onSelectRow) {
            return (
              <button key={key} type="button" className={className} role="row" aria-selected={key === selectedRowKey} onClick={() => onSelectRow(row)}>
                {cells(row)}
              </button>
            );
          }
          return (
            <div key={key} className={className} role="row">
              {cells(row)}
            </div>
          );
        })}
      </div>
    </div>
  );
}
