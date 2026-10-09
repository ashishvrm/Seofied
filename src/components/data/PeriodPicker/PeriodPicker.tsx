import { Select } from '@/components/ui/Form/Select';
import {
  ANALYTICS_COMPARISON_LABELS,
  ANALYTICS_COMPARISONS,
  ANALYTICS_RANGE_LABELS,
  ANALYTICS_RANGES,
  type AnalyticsComparison,
  type AnalyticsRange,
} from '@/domain/analytics/analyticsRange';
import styles from './PeriodPicker.module.scss';

type PeriodPickerProps = {
  range: AnalyticsRange;
  comparison: AnalyticsComparison;
  onRangeChange: (range: AnalyticsRange) => void;
  onComparisonChange: (comparison: AnalyticsComparison) => void;
};

const RANGE_OPTIONS = ANALYTICS_RANGES.map((value) => ({ value, label: ANALYTICS_RANGE_LABELS[value] }));
const COMPARISON_OPTIONS = ANALYTICS_COMPARISONS.map((value) => ({ value, label: ANALYTICS_COMPARISON_LABELS[value] }));

/** The reporting period and what it's compared with, as two compact dropdowns for a card's corner. */
export function PeriodPicker({ range, comparison, onRangeChange, onComparisonChange }: PeriodPickerProps) {
  return (
    <div className={styles.picker} role="group" aria-label="Reporting period">
      <Select size="sm" aria-label="Date range" options={RANGE_OPTIONS} value={range} onChange={onRangeChange} />
      <Select size="sm" aria-label="Compare with" options={COMPARISON_OPTIONS} value={comparison} onChange={onComparisonChange} />
    </div>
  );
}
