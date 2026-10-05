'use client';

import { useState } from 'react';
import { Badge, Button, Card, DataTable, Text, type DataTableColumn } from '@/components/ui';
import type { ContentMapCell, ContentMapRow } from '@/domain/datasets/opportunityDatasets';
import { COVERAGE_INFO, INTENT_STAGES } from '@/domain/opportunities/keywordOpportunity';
import { formatCompact, formatNumber, pluralize } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import { cssVariables } from '@/lib/ui/cssVariables';
import { paletteColorValue } from '@/lib/ui/paletteColor';
import styles from './ContentMap.module.scss';

type MapTopic = ContentMapRow & { clusters: ContentMapRow[] };
type Selection = { row: number; stage: number };
type CellKeyword = ContentMapCell['keywords'][number];

const STAGE_EXAMPLES = ['“what is”, “signs of”', '“best”, “vs”, “cost”', '“online”, “near me”, “book”'];

type ContentMapProps = {
  topics: readonly MapTopic[];
  canEdit: boolean;
  onAct: (rowName: string, stage: string, cell: ContentMapCell) => void;
};

/** Topic × intent grid: which page owns each kind of search, where pages compete and where there's nothing. */
export function ContentMap({ topics, canEdit, onAct }: ContentMapProps) {
  const [topicIndex, setTopicIndex] = useState<number | null>(null);
  const [selection, setSelection] = useState<Selection>({ row: 0, stage: 1 });
  const rows: readonly ContentMapRow[] = topicIndex === null ? topics : topics[topicIndex].clusters;
  const largest = Math.max(1, ...rows.map(rowVolume));
  const selectedRow = rows[Math.min(selection.row, rows.length - 1)];
  const selectedCell = selectedRow?.cells[selection.stage];

  const drill = (index: number) => {
    setTopicIndex(index);
    setSelection({ row: 0, stage: 1 });
  };

  const keywordColumns: DataTableColumn<CellKeyword>[] = [
    {
      key: 'keyword',
      header: 'Keyword · page',
      width: 'minmax(160px, 1fr)',
      render: (keyword) => (
        <>
          <span className={styles.keyword}>{keyword.keyword}</span>
          <Text variant="caption">{keyword.page ?? 'No page'}</Text>
        </>
      ),
    },
    { key: 'volume', header: 'Searches', width: '70px', align: 'end', render: (keyword) => formatNumber(keyword.monthlyVolume) },
    { key: 'you', header: 'You', width: '40px', align: 'end', render: (keyword) => (keyword.position ? `#${keyword.position}` : '—') },
  ];

  return (
    <Card>
      <div className={styles.header}>
        <nav className={styles.breadcrumb} aria-label="Content map level">
          <button type="button" className={styles.crumb} onClick={() => setTopicIndex(null)} aria-current={topicIndex === null ? 'page' : undefined}>
            All topics
          </button>
          {topicIndex !== null ? (
            <>
              <span aria-hidden="true">›</span>
              <span className={styles.crumbCurrent}>{topics[topicIndex].name}</span>
            </>
          ) : null}
        </nav>
        <div className={styles.legend}>
          {Object.values(COVERAGE_INFO).map((info) => (
            <span key={info.label} className={styles.legendItem} style={cssVariables({ '--state-color': paletteColorValue(info.color) })}>
              <span className={styles.swatch} />
              {info.label}
            </span>
          ))}
        </div>
      </div>
      <Text variant="caption">
        {topicIndex === null
          ? 'Each row is a topic. Click a topic name to see its clusters; click any cell to see the keywords and which page owns them.'
          : `Clusters inside ${topics[topicIndex].name}. Click a cell to see keywords and pages.`}
      </Text>

      <div className={styles.layout}>
        <div className={styles.grid} role="grid" aria-label="Content map">
          <div className={styles.gridRow} role="row">
            <span role="columnheader" />
            {INTENT_STAGES.map((stage, index) => (
              <span key={stage} role="columnheader" className={styles.stageHeader}>
                <span className={styles.stageName}>{stage}</span>
                <span className={styles.stageExample}>{STAGE_EXAMPLES[index]}</span>
              </span>
            ))}
          </div>
          {rows.map((row, rowIndex) => (
            <div key={row.name} className={styles.gridRow} role="row">
              <div role="rowheader" className={styles.rowHeader}>
                {topicIndex === null ? (
                  <button type="button" className={styles.rowName} onClick={() => drill(rowIndex)}>
                    {row.name} ›
                  </button>
                ) : (
                  <span className={styles.rowName}>{row.name}</span>
                )}
                <span className={styles.rowBar} style={cssVariables({ '--row-share': `${(rowVolume(row) / largest) * 100}%` })} />
                <Text variant="caption">{formatCompact(rowVolume(row))} searches</Text>
              </div>
              {row.cells.map((cell, stage) => {
                const info = COVERAGE_INFO[cell.state];
                const isSelected = selection.row === rowIndex && selection.stage === stage;
                return (
                  <button
                    key={stage}
                    type="button"
                    role="gridcell"
                    aria-selected={isSelected}
                    className={classNames(styles.cell, isSelected && styles.selectedCell)}
                    style={cssVariables({ '--state-color': paletteColorValue(info.color) })}
                    onClick={() => setSelection({ row: rowIndex, stage })}
                  >
                    <span className={styles.cellState}>
                      <span className={styles.swatch} />
                      {info.label}
                    </span>
                    <span className={styles.cellFacts}>
                      {pluralize(cell.keywordCount, 'keyword')} · {formatCompact(cell.monthlyVolume)}/mo
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {selectedRow && selectedCell ? (
          <aside className={styles.detail} aria-label="Selected cell">
            <Badge color={COVERAGE_INFO[selectedCell.state].color}>{COVERAGE_INFO[selectedCell.state].label}</Badge>
            <span className={styles.detailTitle}>
              {selectedRow.name} · {INTENT_STAGES[selection.stage]}
            </span>
            <Text variant="caption">
              {pluralize(selectedCell.keywordCount, 'keyword')} · {formatCompact(selectedCell.monthlyVolume)} searches / mo
            </Text>
            <p className={styles.advice}>{COVERAGE_INFO[selectedCell.state].advice}</p>
            <DataTable
              label="Keywords in this cell"
              columns={keywordColumns}
              rows={selectedCell.keywords}
              rowKey={(keyword) => keyword.keyword}
              minWidth={260}
            />
            {canEdit ? (
              <Button variant="primary" onClick={() => onAct(selectedRow.name, INTENT_STAGES[selection.stage], selectedCell)}>
                {COVERAGE_INFO[selectedCell.state].action}
              </Button>
            ) : null}
          </aside>
        ) : null}
      </div>
    </Card>
  );
}

function rowVolume(row: ContentMapRow): number {
  return row.cells.reduce((total, cell) => total + cell.monthlyVolume, 0);
}
