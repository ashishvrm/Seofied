'use client';

import { useToast } from '@/components/ui';
import { useOutreachMutations, useOutreachProspectsQuery } from '@/data/hooks/useOutreachQueries';
import { useSetting } from '@/data/hooks/useSettingQueries';
import type { Backlink, LinkGap } from '@/domain/datasets/linkDatasets';
import { DisavowFile } from '@/domain/links/DisavowFile';
import { disavowHistorySetting, disavowQueueSetting, linkMonitorAlertsSetting } from '@/domain/links/linkSettings';
import { OUTREACH_STAGE_INFO, type OutreachProspect, type OutreachStage } from '@/domain/links/outreachProspect';
import { routes } from '@/domain/navigation/routes';
import { fullNameOf } from '@/domain/workspace/session';
import { downloadTextFile } from '@/lib/browser/downloadFile';
import { CsvDocument } from '@/lib/csv/CsvDocument';
import { formatShortDate, pluralize, toCalendarDate } from '@/lib/format/formatters';
import { useActiveClient } from '../workspace/ActiveClientProvider';
import { useWorkActions } from '../workspace/useWorkActions';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import { outreachApi } from './outreachApi';

/** Campaign for strong sites picked straight from the "Worth getting" link gaps. */
export const LINK_GAP_CAMPAIGN = 'Competitor link gaps';

/** Everything the Links screen can do: outreach, exports, the disavow queue and file, monitoring alerts. */
export function useLinkActions() {
  const client = useActiveClient();
  const { session } = useWorkspace();
  const { addTask } = useWorkActions();
  const { showToast } = useToast();
  const prospectsQuery = useOutreachProspectsQuery(client.id);
  const { addProspects, recordActivity } = useOutreachMutations(client.id);
  const monitorAlerts = useSetting(linkMonitorAlertsSetting, client.id);
  const disavowQueue = useSetting(disavowQueueSetting, client.id);
  const disavowHistory = useSetting(disavowHistorySetting, client.id);
  const prospects = prospectsQuery.data ?? [];
  const failed = () => showToast('That didn’t save. Please try again.');
  const outreachLink = (campaign: string) => ({ label: 'Open Outreach', href: routes.clientScreen(client.id, 'links', { tab: 'outreach', campaign }) });

  const addGapsAsProspects = (gaps: readonly LinkGap[], campaignName: string) => {
    const known = new Set(prospects.map((prospect) => prospect.domain));
    const fresh = gaps.filter((gap) => !known.has(gap.domain));
    if (!fresh.length) {
      showToast('Every strong site that links to your competitors is already in outreach.');
      return;
    }
    const found = `Found ${formatShortDate(toCalendarDate(new Date()))}`;
    addProspects.mutate(
      fresh.map((gap) => ({ domain: gap.domain, contact: '', authority: gap.authority, campaignName, lastActivity: found })),
      {
        onSuccess: (added) => showToast(`${pluralize(added.length, 'prospect')} added to “${campaignName}”.`, outreachLink(campaignName)),
        onError: failed,
      },
    );
  };

  const moveProspect = (prospect: OutreachProspect, stage: OutreachStage) =>
    recordActivity.mutate(
      { prospectId: prospect.id, stage, lastActivity: stage === 'won' ? 'Link live' : `Moved to ${OUTREACH_STAGE_INFO[stage].label.toLowerCase()}` },
      {
        onSuccess: () =>
          showToast(`${prospect.domain} → ${OUTREACH_STAGE_INFO[stage].label}${stage === 'won' ? ' — add the link to Monitor once it’s live.' : ''}`),
        onError: failed,
      },
    );

  const draftFollowUp = async (prospect: OutreachProspect): Promise<string | null> => {
    try {
      return (await outreachApi.draftFollowUp(client.id, prospect.id)).draft;
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'We couldn’t draft that email right now.');
      return null;
    }
  };

  const markEmailSent = async (prospect: OutreachProspect, email: string) => {
    const isCopied = await navigator.clipboard.writeText(email).then(
      () => true,
      () => false,
    );
    const isFirstContact = prospect.stage === 'prospect';
    recordActivity.mutate(
      { prospectId: prospect.id, stage: isFirstContact ? 'contacted' : prospect.stage, lastActivity: isFirstContact ? 'Pitch sent' : 'Follow-up sent' },
      {
        onSuccess: () => showToast(isCopied ? 'Email copied — paste it into your mail app. Marked as sent.' : 'Marked as sent. Copy the email from the box.'),
        onError: failed,
      },
    );
  };

  const exportBacklinks = (links: readonly Backlink[]) => {
    const csv = CsvDocument.fromRecords(
      ['Linking domain', 'Linking page', 'Anchor text', 'Points to', 'Authority', 'Type', 'First seen', 'Status'],
      links.map((link) => [
        link.domain,
        link.sourcePath,
        link.anchor,
        link.targetPath,
        link.authority,
        link.isFollow ? 'Follow' : 'Nofollow',
        link.firstSeen,
        link.status,
      ]),
    );
    downloadTextFile(`${client.name} backlinks.csv`, csv.toString());
  };

  const queueForDisavow = (domains: readonly string[]) => {
    const next = [...new Set([...disavowQueue.value, ...domains.map(DisavowFile.normalize)])];
    disavowQueue.save(next);
    showToast(`${pluralize(next.length - disavowQueue.value.length, 'domain')} added to the disavow list.`, {
      label: 'Open Disavow',
      href: routes.clientScreen(client.id, 'links', { tab: 'disavow' }),
    });
  };

  const generateDisavowFile = (domains: readonly string[]) => {
    const generatedAt = new Date();
    const file = DisavowFile.build({ clientName: client.name, generatedAt, domains });
    downloadTextFile(DisavowFile.FILE_NAME, file.text, 'text/plain;charset=utf-8');
    disavowHistory.save([
      { generatedAt: generatedAt.toISOString(), generatedBy: fullNameOf(session.user), domains: [...file.domains] },
      ...disavowHistory.value,
    ]);
    disavowQueue.save([]);
    addTask(
      { title: `Upload disavow.txt (${pluralize(file.domains.length, 'domain')}) in Search Console`, area: 'links', priority: 'medium' },
      `${DisavowFile.FILE_NAME} downloaded — uploading it is on your task list.`,
    );
  };

  return {
    prospectsQuery,
    pitchedDomains: new Set(prospects.map((prospect) => prospect.domain)),
    isAddingProspects: addProspects.isPending,
    pitchGap: (gap: LinkGap) => addGapsAsProspects([gap], LINK_GAP_CAMPAIGN),
    findProspects: addGapsAsProspects,
    moveProspect,
    draftFollowUp,
    markEmailSent,
    exportBacklinks,
    monitorAlerts,
    disavowQueue,
    disavowHistory,
    queueForDisavow,
    generateDisavowFile,
  };
}
