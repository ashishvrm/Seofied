import { formatNumber } from '@/lib/format/formatters';
import type { ReviewRequestCampaign } from '../businessProfiles/reviewRequests';
import { campaignProgress, CAMPAIGN_TYPE_LABELS, type CitationCampaign } from '../citations/citations';
import type { OutreachProspect } from '../links/outreachProspect';
import type { AppScreen } from '../navigation/screens';

export type CampaignSummary = {
  name: string;
  kind: 'Citations' | 'Review requests' | 'Link building';
  /** 0–100, or null when progress isn't a fraction of a known total. */
  progress: number | null;
  status: string;
  detail: string;
  screen: AppScreen;
  query: Record<string, string>;
};

/** Every running campaign across Seofied — citations, review requests and outreach — in one list. */
export function activeCampaigns(input: {
  citationCampaigns: readonly CitationCampaign[];
  reviewRequests: readonly ReviewRequestCampaign[];
  prospects: readonly OutreachProspect[];
}): CampaignSummary[] {
  const citations = input.citationCampaigns
    .filter((campaign) => campaign.status !== 'complete')
    .map((campaign): CampaignSummary => {
      const progress = campaignProgress(campaign);
      return {
        name: campaign.name,
        kind: 'Citations',
        progress: progress.livePercent,
        status: campaign.status === 'draft' ? 'Draft' : 'In progress',
        detail: `${CAMPAIGN_TYPE_LABELS[campaign.type]} · ${progress.live} of ${progress.total} live`,
        screen: 'citations',
        query: { tab: 'campaigns' },
      };
    });

  const requests = input.reviewRequests
    .filter((campaign) => campaign.status === 'active')
    .map((campaign): CampaignSummary => ({
      name: campaign.name,
      kind: 'Review requests',
      progress: null,
      status: 'Active',
      detail: `${formatNumber(campaign.reviewsGained)} new reviews from ${formatNumber(campaign.sent)} requests`,
      screen: 'gbp',
      query: { tab: 'requests' },
    }));

  const byCampaign = new Map<string, OutreachProspect[]>();
  for (const prospect of input.prospects) byCampaign.set(prospect.campaignName, [...(byCampaign.get(prospect.campaignName) ?? []), prospect]);
  const outreach = [...byCampaign].map(([name, prospects]): CampaignSummary => {
    const won = prospects.filter((prospect) => prospect.stage === 'won').length;
    const replied = prospects.filter((prospect) => prospect.stage === 'replied' || prospect.stage === 'negotiating').length;
    return {
      name: name || 'Link building',
      kind: 'Link building',
      progress: Math.round((won / prospects.length) * 100),
      status: 'In progress',
      detail: replied ? `${replied} ${replied === 1 ? 'reply' : 'replies'} to follow up · ${won} won` : `${won} of ${prospects.length} links won`,
      screen: 'links',
      query: { tab: 'outreach', campaign: name },
    };
  });

  return [...citations, ...requests, ...outreach];
}
