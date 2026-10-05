import type { PageStatus, PageSummary } from '@/domain/datasets/pageDatasets';
import type { PaletteColor } from '@/lib/ui/paletteColor';

type PageStatusInfo = { label: string; color: PaletteColor; advice: string; action: 'openFix' | 'refresh' | 'none' };

const STATUS_INFO: Record<PageStatus, PageStatusInfo> = {
  healthy: { label: 'Healthy', color: 'success', advice: 'Growing steadily. Keep it fresh — review sources every 6 months.', action: 'none' },
  declining: { label: 'Declining', color: 'chart-4', advice: 'Competitors updated similar pages recently. Add fresher examples and FAQs.', action: 'refresh' },
  decaying: {
    label: 'Decaying',
    color: 'chart-5',
    advice: 'Slow decline for months — the content is ageing. A refresh with new sources is the best fix.',
    action: 'refresh',
  },
  issue: {
    label: 'Issue',
    color: 'danger',
    advice: 'Traffic fell after a technical change. Fixing the issue on Site health should recover it.',
    action: 'openFix',
  },
};

export function pageStatusInfo(status: PageStatus): PageStatusInfo {
  return STATUS_INFO[status];
}

/** Pages losing traffic, which Seofied flags before they fall off page one. */
export function isSlipping(page: PageSummary): boolean {
  return page.status !== 'healthy';
}
