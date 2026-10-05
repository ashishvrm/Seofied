import type { PaletteColor } from '@/lib/ui/paletteColor';

export const OUTREACH_STAGES = ['prospect', 'contacted', 'replied', 'negotiating', 'won'] as const;
export type OutreachStage = (typeof OUTREACH_STAGES)[number];

export const OUTREACH_STAGE_INFO: Record<OutreachStage, { label: string; color: PaletteColor }> = {
  prospect: { label: 'Prospects', color: 'muted' },
  contacted: { label: 'Contacted', color: 'chart-2' },
  replied: { label: 'Replied', color: 'chart-6' },
  negotiating: { label: 'Negotiating', color: 'chart-4' },
  won: { label: 'Won', color: 'success' },
};

/** A site the team is asking for a link, and where the conversation stands. */
export type OutreachProspect = {
  id: string;
  domain: string;
  contact: string;
  authority: number;
  stage: OutreachStage;
  campaignName: string;
  lastActivity: string;
  lastActivityAt: string;
};

export type NewOutreachProspect = Pick<OutreachProspect, 'domain' | 'contact' | 'authority' | 'campaignName' | 'lastActivity'>;

/** The stage `steps` away from `stage`, clamped to the pipeline (null when already at the end). */
export function shiftStage(stage: OutreachStage, steps: number): OutreachStage | null {
  const index = OUTREACH_STAGES.indexOf(stage) + steps;
  return index >= 0 && index < OUTREACH_STAGES.length ? OUTREACH_STAGES[index] : null;
}

/** Campaign names in the order their first prospect appears. */
export function campaignNames(prospects: readonly OutreachProspect[]): string[] {
  return [...new Set(prospects.map((prospect) => prospect.campaignName).filter(Boolean))];
}
