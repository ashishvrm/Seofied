export type PlanKey = 'starter' | 'growth' | 'enterprise';

export type PlanDefinition = {
  key: PlanKey;
  label: string;
  priceLabel: string;
  /** null = no limit. The database enforces it too (create_client_project); keep the two in step. */
  clientLimit: number | null;
  seatLimit: number | null;
  features: readonly string[];
};

export const PLANS: readonly PlanDefinition[] = [
  { key: 'starter', label: 'Starter', priceLabel: '$99 / month', clientLimit: 3, seatLimit: 3, features: ['Rankings, site health and reports', 'Seofied AI'] },
  {
    key: 'growth',
    label: 'Growth',
    priceLabel: '$399 / month',
    clientLimit: 15,
    seatLimit: 10,
    features: ['Everything in Starter', 'Local, citations and business profiles', 'Agents', 'Your own AI providers'],
  },
  {
    key: 'enterprise',
    label: 'Enterprise',
    priceLabel: 'Custom',
    clientLimit: null,
    seatLimit: null,
    features: ['Everything in Growth', 'Single sign-on and audit log export', 'Azure OpenAI and AWS Bedrock', 'Dedicated support'],
  },
];

/** The plan definition for a stored plan key (unknown keys read as Starter). */
export function planDefinition(key: string): PlanDefinition {
  return PLANS.find((plan) => plan.key === key) ?? PLANS[0];
}

/** "3 of 15", or "3" when the plan has no limit. */
export function usageLabel(used: number, limit: number | null): string {
  return limit === null ? `${used}` : `${used} of ${limit}`;
}
