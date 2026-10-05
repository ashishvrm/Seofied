import { RadarChart } from '@/components/charts';
import { Accent, Card, CardTitle, Text } from '@/components/ui';
import type { HeadToHeadMetric } from '@/domain/competitors/CompetitorLandscape';
import type { Competitor } from '@/domain/datasets/competitorDatasets';
import { formatCompact, formatNumber } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import { cssVariables } from '@/lib/ui/cssVariables';
import styles from './HeadToHead.module.scss';

type HeadToHeadProps = {
  competitor: Competitor;
  metrics: readonly HeadToHeadMetric[];
  strengthAxes: readonly string[];
  clientStrengths: readonly number[];
};

/** You vs one competitor: strengths by area and the key numbers side by side. */
export function HeadToHead({ competitor, metrics, strengthAxes, clientStrengths }: HeadToHeadProps) {
  return (
    <Card>
      <Text variant="label">Head to head</Text>
      <div className={styles.layout}>
        <div>
          <CardTitle>Where you win and lose</CardTitle>
          <RadarChart
            axes={strengthAxes}
            series={[
              { name: 'You', color: 'chart-1', values: clientStrengths },
              { name: competitor.domain, color: 'chart-4', values: competitor.strengths },
            ]}
            size={280}
          />
        </div>
        <div className={styles.metrics}>
          <span className={styles.versus}>
            You vs. <Accent>{competitor.domain}</Accent>
          </span>
          {metrics.map((metric) => {
            const largest = Math.max(metric.client, metric.competitor, 1);
            const clientLeads = metric.client >= metric.competitor;
            return (
              <div key={metric.label} className={styles.metric}>
                <span className={styles.metricLabel}>{metric.label}</span>
                <span className={classNames(styles.bar, styles.clientBar)} style={cssVariables({ '--bar-share': `${(metric.client / largest) * 100}%` })} />
                <span className={styles.value}>{formatMetric(metric.client, metric.format)}</span>
                <span
                  className={classNames(styles.bar, styles.competitorBar)}
                  style={cssVariables({ '--bar-share': `${(metric.competitor / largest) * 100}%` })}
                />
                <span className={styles.value}>{formatMetric(metric.competitor, metric.format)}</span>
                <span className={classNames(styles.lead, !clientLeads && styles.behind)}>{clientLeads ? 'You lead' : 'They lead'}</span>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}

function formatMetric(value: number, format: HeadToHeadMetric['format']): string {
  if (format === 'percent') return `${value}%`;
  return value >= 100_000 ? formatCompact(value) : formatNumber(value);
}
