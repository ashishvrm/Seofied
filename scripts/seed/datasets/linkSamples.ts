import {
  backlinksDataset,
  linkGapDataset,
  linkProfileDataset,
  monitoredLinksDataset,
  outreachStatsDataset,
  referringDomainsDataset,
  toxicDomainsDataset,
  type BacklinkStatus,
} from '../../../src/domain/datasets/linkDatasets';
import { DEMO_CLIENT_DATA, DEMO_REFERENCE_DATA } from '../prototype/prototypeSampleData';
import type { DatasetSample } from './AnalyticsDatasetSeed';
import { trendBetween } from './sampleSeries';

const PROTOTYPE_MONTHS = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'];
const MONTH_NUMBER: Record<string, string> = { Jan: '01', Feb: '02', Mar: '03', Jun: '06', Jul: '07', Aug: '08', Sep: '09' };
const BACKLINK_STATUS: Record<string, BacklinkStatus> = { New: 'new', Live: 'live', Lost: 'lost', Toxic: 'toxic' };
const MONITOR_STATUS = { Live: 'live', Changed: 'changed', Removed: 'removed' } as const;

/** "Sep 8" → "2026-09-08"; "Feb 2025" → "2025-02-01". */
function isoDate(label: string): string {
  const [month, dayOrYear] = label.split(' ');
  return dayOrYear.length === 4 ? `${dayOrYear}-${MONTH_NUMBER[month]}-01` : `2026-${MONTH_NUMBER[month]}-${dayOrYear.padStart(2, '0')}`;
}

/** Halcyon Health's backlink profile, link gaps, monitoring, spam and outreach stats, from the prototype. */
export function linkSamples(): DatasetSample[] {
  const { LINK_GAP, NEW_LINKS, LOST_LINKS, BL, RD, MON, TOX } = DEMO_CLIENT_DATA;
  const lostReasons = new Map((LOST_LINKS as unknown as [string, number, string, string, string][]).map(([domain, , , , reason]) => [domain, reason]));
  const newNotes = new Map(
    (NEW_LINKS as unknown as [string, number, string, string, string][]).map(([domain, , , , anchor]) => [domain.split('/')[0], `Anchor ${anchor}`]),
  );
  const referringDomains = [4210, 4260, 4300, 4352, 4410, 4470, 4520, 4580, 4630, 4700, 4774, 4812];

  return [
    {
      definition: linkProfileDataset,
      value: {
        narrative: 'Four big publishers link to your competitors but not to you. Those are the links worth chasing.',
        kpis: [
          {
            key: 'linkingSites',
            label: 'Sites linking to you',
            value: 4812,
            format: 'count',
            change: 38,
            changeSuffix: '',
            note: 'Unique referring domains',
            explanation: 'Distinct websites with at least one live link to any page on your site.',
            trend: referringDomains,
          },
          {
            key: 'newThisMonth',
            label: 'New this month',
            value: 38,
            format: 'count',
            change: 4,
            changeSuffix: '',
            note: 'Best: fastcompany.com',
            explanation: 'Sites that linked to you for the first time in the last 30 days.',
            trend: [22, 25, 24, 28, 27, 31, 30, 29, 33, 35, 34, 38],
          },
          {
            key: 'lostThisMonth',
            label: 'Lost this month',
            value: 12,
            format: 'count',
            change: 0,
            changeSuffix: '',
            note: '3 worth recovering',
            explanation: 'Sites whose last link to you disappeared in the last 30 days.',
            trend: [15, 14, 17, 13, 16, 12, 15, 14, 11, 13, 12, 12],
          },
          {
            key: 'linkStrength',
            label: 'Link strength',
            value: 62,
            format: 'count',
            change: 2,
            changeSuffix: '',
            note: 'Out of 100',
            explanation: 'How much authority your links pass, weighted by the strength and relevance of each linking site.',
            trend: trendBetween(52, 56, 62, 12).map(Math.round),
          },
        ],
        months: PROTOTYPE_MONTHS,
        newLinksByMonth: [22, 25, 24, 28, 27, 31, 30, 29, 33, 35, 34, 38],
        lostLinksByMonth: [15, 14, 17, 13, 16, 12, 15, 14, 11, 13, 12, 12],
        referringDomainsByMonth: referringDomains,
        anchorMix: [
          { label: 'Your brand', share: 46, isSpam: false },
          { label: 'Plain URL', share: 21, isSpam: false },
          { label: 'Topic words', share: 18, isSpam: false },
          { label: 'Generic (“click here”)', share: 11, isSpam: false },
          { label: 'Spammy', share: 4, isSpam: true },
        ],
        authorityBands: [
          { label: '80–100', domains: 612 },
          { label: '50–79', domains: 1480 },
          { label: '20–49', domains: 1904 },
          { label: 'Under 20', domains: 816 },
        ],
      },
    },
    {
      definition: linkGapDataset,
      value: {
        items: (LINK_GAP as unknown as [string, number, number, string][]).map(([domain, authority, competitorsLinked, reason]) => ({
          domain,
          authority,
          competitorsLinked,
          reason,
        })),
      },
    },
    {
      definition: backlinksDataset,
      value: {
        items: (BL as unknown as [string, string, string, string, number, string, string, string][]).map(
          ([domain, sourcePath, anchor, targetPath, authority, follow, firstSeen, status]) => ({
            domain,
            sourcePath,
            anchor,
            targetPath,
            authority,
            isFollow: follow === 'Follow',
            firstSeen: isoDate(firstSeen),
            status: BACKLINK_STATUS[status],
            note: lostReasons.get(domain) ?? (status === 'New' ? newNotes.get(domain) : undefined),
          }),
        ),
      },
    },
    {
      definition: referringDomainsDataset,
      value: {
        items: (RD as unknown as [string, number, number, number, string, string][]).map(([domain, authority, links, followPercent, firstSeen, siteType]) => ({
          domain,
          authority,
          links,
          followPercent,
          firstSeen,
          siteType,
        })),
      },
    },
    {
      definition: monitoredLinksDataset,
      value: {
        items: (MON as unknown as [string, string, string, keyof typeof MONITOR_STATUS, string, string][]).map(
          ([linkingUrl, targetPath, anchor, status, checkedLabel, change]) => ({
            linkingUrl,
            targetPath,
            anchor,
            status: MONITOR_STATUS[status],
            change,
            checkedLabel,
          }),
        ),
      },
    },
    {
      definition: toxicDomainsDataset,
      value: {
        summary: 'Probably a spam attack in July. No measurable harm yet — but you can tell Google to ignore them.',
        items: (TOX as unknown as [string, number, string, number][]).map(([domain, toxicity, reason, links]) => ({ domain, toxicity, reason, links })),
      },
    },
    {
      definition: outreachStatsDataset,
      value: {
        campaigns: DEMO_REFERENCE_DATA.OUT_CAMPS.map((campaign, index) => {
          const [sent, openRate, replyRate, linksWon] = [
            [46, 71, 24, 6],
            [120, 64, 18, 9],
            [38, 69, 29, 4],
          ][index];
          return { campaign, sent, openRate, replyRate, linksWon };
        }),
      },
    },
  ];
}
