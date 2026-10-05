'use client';

import { Card, FilterChips, Switch } from '@/components/ui';
import { AGENT_MODES, agentModeLabel, type Agent, type AgentMode } from '@/domain/agents/agent';
import { formatRelativeTime } from '@/lib/format/formatters';
import styles from './AgentCard.module.scss';

const MODE_OPTIONS = AGENT_MODES.map((mode) => ({ value: mode, label: agentModeLabel(mode) }));

type AgentCardProps = {
  agent: Agent;
  canManage: boolean;
  onToggle: (agent: Agent, enabled: boolean) => void;
  onModeChange: (agent: Agent, mode: AgentMode) => void;
};

/** One agent: what it does, when it runs, its last run, and how much it may do on its own. */
export function AgentCard({ agent, canManage, onToggle, onModeChange }: AgentCardProps) {
  const lastRun = agent.lastRunAt ? `${formatRelativeTime(agent.lastRunAt)} · ${agent.lastRunSummary}` : 'Not run yet';
  return (
    <Card className={agent.enabled ? undefined : styles.paused}>
      <div className={styles.top}>
        <span className={styles.name}>{agent.name}</span>
        <Switch
          checked={agent.enabled}
          onChange={(enabled) => onToggle(agent, enabled)}
          disabled={!canManage}
          ariaLabel={`${agent.enabled ? 'Pause' : 'Resume'} ${agent.name}`}
        />
      </div>
      <p className={styles.description}>{agent.description}</p>
      <dl className={styles.facts}>
        <div>
          <dt>Runs</dt>
          <dd>{agent.scheduleLabel}</dd>
        </div>
        <div>
          <dt>Last run</dt>
          <dd>{lastRun}</dd>
        </div>
      </dl>
      <div className={styles.freedom}>
        <span className={styles.freedomLabel}>Freedom</span>
        {canManage ? (
          <FilterChips options={MODE_OPTIONS} value={agent.mode} onChange={(mode) => onModeChange(agent, mode)} label={`How much ${agent.name} does alone`} />
        ) : (
          <span className={styles.mode}>{agentModeLabel(agent.mode)}</span>
        )}
      </div>
    </Card>
  );
}
