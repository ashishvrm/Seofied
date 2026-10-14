import { describe, expect, it } from 'vitest';
import { isShareActive, periodLabel, periodMonthCount, reportReferenceDate, type ReportShare } from './report';

const sentOn = (date: string) => ({ sentAt: `${date}T12:00:00`, approvedAt: null });

describe('report periods', () => {
  it('labels the period before the send date', () => {
    expect(periodLabel({ period: 'month', periodStart: null, periodEnd: null, ...sentOn('2026-10-02') })).toBe('September 2026');
    expect(periodLabel({ period: 'month', periodStart: null, periodEnd: null, ...sentOn('2026-01-05') })).toBe('December 2025');
    expect(periodLabel({ period: 'quarter', periodStart: null, periodEnd: null, ...sentOn('2026-10-02') })).toBe('Q3 2026');
    expect(periodLabel({ period: 'ytd', periodStart: null, periodEnd: null, ...sentOn('2026-10-02') })).toBe('2026 to date');
    expect(periodLabel({ period: 'custom', periodStart: '2026-07-19', periodEnd: '2026-08-18', ...sentOn('2026-10-02') })).toBe('Jul 19 – Aug 18');
    expect(periodLabel({ period: 'custom', periodStart: null, periodEnd: null, ...sentOn('2026-10-02') })).toBe('Custom range');
  });

  it('counts the months of trend a period shows', () => {
    expect(periodMonthCount({ period: 'month', periodStart: null, periodEnd: null, ...sentOn('2026-10-02') })).toBe(3);
    expect(periodMonthCount({ period: 'quarter', periodStart: null, periodEnd: null, ...sentOn('2026-10-02') })).toBe(6);
    expect(periodMonthCount({ period: 'ytd', periodStart: null, periodEnd: null, ...sentOn('2026-10-02') })).toBe(10);
    expect(periodMonthCount({ period: 'ytd', periodStart: null, periodEnd: null, ...sentOn('2026-01-02') })).toBe(2);
    expect(periodMonthCount({ period: 'custom', periodStart: '2025-11-01', periodEnd: '2026-02-15', ...sentOn('2026-10-02') })).toBe(4);
  });

  it('measures from when the report was sent, then approved, then today', () => {
    const today = new Date(2026, 9, 14);
    expect(reportReferenceDate({ sentAt: null, approvedAt: null }, today)).toBe(today);
    expect(reportReferenceDate({ sentAt: null, approvedAt: '2026-09-01T00:00:00Z' }, today).toISOString()).toBe('2026-09-01T00:00:00.000Z');
  });
});

describe('isShareActive', () => {
  const share = (overrides: Partial<ReportShare>): ReportShare => ({
    id: 's',
    reportId: 'r',
    tokenHint: 'abcd',
    hasPassword: false,
    expiresAt: null,
    revokedAt: null,
    viewCount: 0,
    lastViewedAt: null,
    createdAt: '2026-10-01T00:00:00Z',
    ...overrides,
  });
  const now = Date.parse('2026-10-14T00:00:00Z');

  it('is active until revoked or expired', () => {
    expect(isShareActive(share({}), now)).toBe(true);
    expect(isShareActive(share({ expiresAt: '2026-10-15T00:00:00Z' }), now)).toBe(true);
    expect(isShareActive(share({ expiresAt: '2026-10-13T00:00:00Z' }), now)).toBe(false);
    expect(isShareActive(share({ revokedAt: '2026-10-02T00:00:00Z' }), now)).toBe(false);
  });
});
