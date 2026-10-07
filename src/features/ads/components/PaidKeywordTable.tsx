import { Badge, Button, Card, CardHeader, DataTable, StatusDot, Text, type DataTableColumn } from '@/components/ui';
import type { PaidKeywordAdvice } from '@/domain/ads/PaidKeywordAdvice';
import type { PaidKeyword } from '@/domain/datasets/adDatasets';
import { formatVolume, pluralize } from '@/lib/format/formatters';
import type { PaletteColor } from '@/lib/ui/paletteColor';
import styles from './PaidKeywordTable.module.scss';

const ADVICE_COLOR: Record<PaidKeywordAdvice['kind'], PaletteColor> = {
  'defend-brand': 'danger',
  'test-pausing': 'success',
  'worth-bidding': 'chart-2',
};

type PaidKeywordTableProps = {
  keywords: readonly PaidKeyword[];
  /** Every competitor in the spend comparison, in a fixed order so the bidder dots line up. */
  competitors: readonly string[];
  adviceFor: (keyword: PaidKeyword) => PaidKeywordAdvice | null;
  canEdit: boolean;
  isSaving: boolean;
  isPlanned: (keyword: PaidKeyword, advice: PaidKeywordAdvice) => boolean;
  onPlan: (keyword: PaidKeyword, advice: PaidKeywordAdvice) => void;
  onExport: () => void;
};

/** Keywords with ads on them, who bids, the client's free position and what to do. */
export function PaidKeywordTable({ keywords, competitors, adviceFor, canEdit, isSaving, isPlanned, onPlan, onExport }: PaidKeywordTableProps) {
  const actionable = keywords.filter((keyword) => adviceFor(keyword) !== null).length;
  const columns: DataTableColumn<PaidKeyword>[] = [
    { key: 'keyword', header: 'Keyword', width: 'minmax(180px, 1.6fr)', render: (keyword) => <span className={styles.keyword}>{keyword.keyword}</span> },
    { key: 'cpc', header: 'Cost/click', width: '90px', align: 'end', render: (keyword) => `$${keyword.costPerClick.toFixed(2)}` },
    { key: 'searches', header: 'Searches', width: '84px', align: 'end', render: (keyword) => formatVolume(keyword.monthlySearches) },
    {
      key: 'advertisers',
      header: 'Who advertises',
      width: '130px',
      render: (keyword) => <BidderDots competitors={competitors} keyword={keyword} />,
    },
    {
      key: 'organic',
      header: 'You (free)',
      width: '84px',
      align: 'end',
      render: (keyword) => (keyword.organicPosition === null ? '—' : `#${keyword.organicPosition}`),
    },
    {
      key: 'advice',
      header: 'Suggestion',
      width: 'minmax(260px, 1.8fr)',
      render: (keyword) => {
        const advice = adviceFor(keyword);
        if (!advice) return null;
        return (
          <span className={styles.advice}>
            <Badge color={ADVICE_COLOR[advice.kind]}>{advice.summary}</Badge>
            {isPlanned(keyword, advice) ? (
              <Text variant="caption">✓ In Tasks</Text>
            ) : canEdit ? (
              <Button size="sm" variant="ghost" disabled={isSaving} onClick={() => onPlan(keyword, advice)}>
                Add task
              </Button>
            ) : null}
          </span>
        );
      },
    },
  ];

  return (
    <Card padding="list" stacked={false}>
      <div className={styles.header}>
        <CardHeader
          title="Keywords with ads"
          description={`${pluralize(actionable, 'keyword')} worth a change. Dots show which competitors bid: ${competitors.join(' · ')}.`}
          action={
            <Button size="sm" onClick={onExport}>
              Export CSV
            </Button>
          }
        />
      </div>
      <DataTable label="Keywords with ads" columns={columns} rows={keywords} rowKey={(keyword) => keyword.keyword} minWidth={820} />
    </Card>
  );
}

function BidderDots({ competitors, keyword }: { competitors: readonly string[]; keyword: PaidKeyword }) {
  const bidders = new Set(keyword.competitorAdvertisers);
  const label = bidders.size ? `Bidding: ${keyword.competitorAdvertisers.join(', ')}` : 'No competitors bidding';
  return (
    <span className={styles.bidders} title={label} aria-label={label} role="img">
      {competitors.map((domain) => (
        <StatusDot key={domain} color={bidders.has(domain) ? 'ink' : 'border-strong'} />
      ))}
      {keyword.clientAdvertises ? <span className={styles.you}>+ you</span> : null}
    </span>
  );
}
