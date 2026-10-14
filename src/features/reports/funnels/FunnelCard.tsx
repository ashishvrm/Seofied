import { FunnelChart } from '@/components/charts';
import { Badge, Button, Card, CardHeader, DeltaBadge, SegmentedControl, Text } from '@/components/ui';
import { useSetting } from '@/data/hooks/useSettingQueries';
import { funnelOrientationSetting, type Funnel, type FunnelOrientation } from '@/domain/funnels/funnel';
import { evaluateFunnel, type FunnelMetricValues, type FunnelResult } from '@/domain/funnels/FunnelCalculator';
import { findFunnelMetric } from '@/domain/funnels/funnelMetrics';
import { formatCompact } from '@/lib/format/formatters';
import { categoryColor } from '@/lib/ui/paletteColor';
import { useWorkspace } from '../../workspace/WorkspaceProvider';
import styles from './Funnels.module.scss';

const ORIENTATION_OPTIONS: readonly { value: FunnelOrientation; label: string }[] = [
  { value: 'vertical', label: 'Vertical' },
  { value: 'horizontal', label: 'Horizontal' },
];

type FunnelCardProps = {
  funnel: Pick<Funnel, 'name' | 'description' | 'stages' | 'createdBySuggestion'>;
  values: FunnelMetricValues;
  periodLabel: string;
  /** Edit and delete; omitted for previews and read-only people. */
  actions?: { onEdit: () => void; onDelete: () => void };
  /** Shown above the chart (an AI suggestion's reasoning). */
  note?: string;
};

/** One metric funnel for the chosen period: each stage, conversion between stages and the change since last period. */
export function FunnelCard({ funnel, values, periodLabel, actions, note }: FunnelCardProps) {
  const result = evaluateFunnel(funnel.stages, values);
  const missing = [...new Set(result.stages.flatMap((stage) => stage.missingMetrics))];
  const { session } = useWorkspace();
  const orientation = useSetting(funnelOrientationSetting, session.user.userId);
  return (
    <Card>
      <CardHeader
        title={funnel.name}
        description={funnel.description || periodLabel}
        action={
          <div className={styles.cardActions}>
            {funnel.createdBySuggestion && actions ? <Badge color="chart-6">Suggested by AI</Badge> : null}
            <SegmentedControl label="Funnel layout" options={ORIENTATION_OPTIONS} value={orientation.value} onChange={(value) => orientation.save(value)} />
            {actions ? (
              <>
                <Button size="sm" variant="ghost" onClick={actions.onEdit}>
                  Edit
                </Button>
                <Button size="sm" variant="ghost" onClick={actions.onDelete}>
                  Delete
                </Button>
              </>
            ) : null}
          </div>
        }
      />
      {note ? <Text variant="caption">{note}</Text> : null}
      <FunnelChart
        label={funnel.name}
        orientation={orientation.value}
        formatCount={formatCompact}
        stages={result.stages.map((stage, index) => ({
          name: stage.name,
          value: stage.value,
          displayValue: stage.value === null ? 'No data' : formatCompact(stage.value),
          detail: funnel.stages[index].metricKeys.map((key) => findFunnelMetric(key)?.label ?? key).join(' + '),
          conversionLabel: conversionLabel(stage.conversionFromPrevious, result.stages[index - 1]?.name ?? ''),
          trailing: stage.value === null ? null : <DeltaBadge value={stage.change} suffix="%" />,
          color: categoryColor(index),
          isBiggestDrop: result.biggestDropIndex === index && result.stages.length > 2,
        }))}
      />
      <p className={styles.summary}>{summarize(result)}</p>
      {result.stages.some((stage) => stage.usesLatestTotals) ? (
        <Text variant="caption">Business Profile actions are the latest synced totals; they aren’t split by month yet, so they have no change.</Text>
      ) : null}
      {missing.length ? (
        <Text variant="caption">
          No data yet for {missing.map((key) => findFunnelMetric(key)?.label ?? key).join(', ')} — connect the tool to fill these in.
        </Text>
      ) : null}
    </Card>
  );
}

/** "12.4% of awareness"; a stage bigger than the one before measures a different group, so say so. */
function conversionLabel(conversion: number | null, previousName: string): string | undefined {
  if (conversion === null) return undefined;
  return conversion > 100
    ? `Larger than ${previousName.toLowerCase()} — these stages count different people`
    : `${conversion}% of ${previousName.toLowerCase()}`;
}

/** "2.1% of awareness reaches conversion. The biggest drop is consideration → conversion (0.4%)." */
function summarize(result: FunnelResult): string {
  const first = result.stages[0];
  const last = result.stages.at(-1);
  if (result.overallConversion === null || !first || !last) return 'Add data to the first and last stages to see the overall conversion.';
  const overall = `${result.overallConversion}% of ${first.name.toLowerCase()} reaches ${last.name.toLowerCase()}.`;
  if (result.biggestDropIndex === null || result.stages.length < 3) return overall;
  const drop = result.stages[result.biggestDropIndex];
  return `${overall} The biggest drop is ${result.stages[result.biggestDropIndex - 1].name.toLowerCase()} → ${drop.name.toLowerCase()} (${drop.conversionFromPrevious}% carry on).`;
}
