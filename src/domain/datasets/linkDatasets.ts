import { z } from 'zod';
import { clientDataset } from './DatasetDefinition';
import { headlineKpiSchema, isoDateSchema } from './datasetSchemas';

const BACKLINK_SOURCE = 'Backlink index';

/** Headline link numbers, monthly gains and losses, anchor mix and referring-domain growth. */
export const linkProfileDataset = clientDataset(
  'links.profile',
  z.object({
    narrative: z.string(),
    kpis: z.array(headlineKpiSchema),
    months: z.array(z.string()),
    newLinksByMonth: z.array(z.number().int()),
    lostLinksByMonth: z.array(z.number().int()),
    referringDomainsByMonth: z.array(z.number().int()),
    anchorMix: z.array(z.object({ label: z.string(), share: z.number(), isSpam: z.boolean() })),
    authorityBands: z.array(z.object({ label: z.string(), domains: z.number().int() })),
  }),
  BACKLINK_SOURCE,
);

const linkGapSchema = z.object({
  domain: z.string(),
  authority: z.number().int().min(0).max(100),
  competitorsLinked: z.number().int().positive(),
  reason: z.string(),
});

export type LinkGap = z.infer<typeof linkGapSchema>;

/** Strong sites that link to competitors but not to the client: the links worth chasing. */
export const linkGapDataset = clientDataset('links.gaps', z.object({ items: z.array(linkGapSchema) }), `${BACKLINK_SOURCE} and competitor links`);

export const BACKLINK_STATUSES = ['new', 'live', 'lost', 'toxic'] as const;
export type BacklinkStatus = (typeof BACKLINK_STATUSES)[number];

const backlinkSchema = z.object({
  domain: z.string(),
  /** Path of the linking page on its own site. */
  sourcePath: z.string(),
  anchor: z.string(),
  /** Path on the client's site the link points to. */
  targetPath: z.string(),
  authority: z.number().int().min(0).max(100),
  isFollow: z.boolean(),
  firstSeen: isoDateSchema,
  status: z.enum(BACKLINK_STATUSES),
  /** Why a lost link disappeared, or what makes a new one notable. */
  note: z.string().optional(),
});

export type Backlink = z.infer<typeof backlinkSchema>;

/** Individual links pointing at the client's site. */
export const backlinksDataset = clientDataset('links.backlinks', z.object({ items: z.array(backlinkSchema) }), BACKLINK_SOURCE);

const referringDomainSchema = z.object({
  domain: z.string(),
  authority: z.number().int().min(0).max(100),
  links: z.number().int().nonnegative(),
  followPercent: z.number().min(0).max(100),
  firstSeen: z.string(),
  siteType: z.string(),
});

export type ReferringDomain = z.infer<typeof referringDomainSchema>;

/** The strongest sites linking to the client. */
export const referringDomainsDataset = clientDataset('links.referringDomains', z.object({ items: z.array(referringDomainSchema) }), BACKLINK_SOURCE);

export const MONITORED_LINK_STATUSES = ['live', 'changed', 'removed'] as const;

const monitoredLinkSchema = z.object({
  linkingUrl: z.string(),
  targetPath: z.string(),
  anchor: z.string(),
  status: z.enum(MONITORED_LINK_STATUSES),
  change: z.string(),
  checkedLabel: z.string(),
});

export type MonitoredLink = z.infer<typeof monitoredLinkSchema>;

/** Links the team earned, re-checked daily so losses and changes are caught. */
export const monitoredLinksDataset = clientDataset('links.monitor', z.object({ items: z.array(monitoredLinkSchema) }), 'Daily link checks');

const toxicDomainSchema = z.object({
  domain: z.string(),
  toxicity: z.number().int().min(0).max(100),
  reason: z.string(),
  links: z.number().int().positive(),
});

export type ToxicDomain = z.infer<typeof toxicDomainSchema>;

/** Spammy domains linking to the client, scored by how likely they are to be harmful. */
export const toxicDomainsDataset = clientDataset(
  'links.toxicDomains',
  z.object({ summary: z.string(), items: z.array(toxicDomainSchema) }),
  `${BACKLINK_SOURCE} spam scoring`,
);

const campaignStatsSchema = z.object({
  campaign: z.string(),
  sent: z.number().int().nonnegative(),
  openRate: z.number().min(0).max(100),
  replyRate: z.number().min(0).max(100),
  linksWon: z.number().int().nonnegative(),
});

export type CampaignStats = z.infer<typeof campaignStatsSchema>;

/** Email engagement for each outreach campaign. */
export const outreachStatsDataset = clientDataset('links.outreachStats', z.object({ campaigns: z.array(campaignStatsSchema) }), 'Outreach mailbox');
