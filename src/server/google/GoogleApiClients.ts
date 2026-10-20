import 'server-only';
import { z } from 'zod';
import type { GooglePropertyOption } from '@/domain/integrations/googleProducts';
import { UpstreamError } from '@/server/http/ApiError';

const TIMEOUT_MS = 60_000;
const ANALYTICS_ADMIN = 'https://analyticsadmin.googleapis.com/v1beta';
const ANALYTICS_DATA = 'https://analyticsdata.googleapis.com/v1beta';
const SEARCH_CONSOLE = 'https://www.googleapis.com/webmasters/v3';

/** An authenticated JSON call to a Google API, with the API's own error message on failure. */
async function googleJson(accessToken: string, url: string, init: { method?: 'GET' | 'POST'; body?: unknown } = {}): Promise<unknown> {
  const response = await fetch(url, {
    method: init.method ?? 'GET',
    headers: { authorization: `Bearer ${accessToken}`, 'content-type': 'application/json' },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = z.object({ error: z.object({ message: z.string() }) }).safeParse(body);
    const reason = message.success ? message.data.error.message : `status ${response.status}`;
    if (response.status === 403)
      throw new UpstreamError(`Google denied access: ${reason} (is the API enabled in your Google Cloud project, and can this account see the property?)`);
    throw new UpstreamError(`Google returned an error: ${reason}`);
  }
  return body;
}

const runReportSchema = z.object({
  dimensionHeaders: z.array(z.object({ name: z.string() })).default([]),
  rows: z.array(z.object({ dimensionValues: z.array(z.object({ value: z.string() })), metricValues: z.array(z.object({ value: z.string() })) })).default([]),
});

export type ReportRow = { dimensions: string[]; metrics: number[] };

/** GA4: the properties an account can see, and reports from the Data API. */
export class GoogleAnalyticsClient {
  constructor(private readonly accessToken: string) {}

  async properties(connectionId: string): Promise<GooglePropertyOption[]> {
    const summarySchema = z.object({
      accountSummaries: z
        .array(
          z.object({
            displayName: z.string().default(''),
            propertySummaries: z.array(z.object({ property: z.string(), displayName: z.string() })).default([]),
          }),
        )
        .default([]),
      nextPageToken: z.string().optional(),
    });
    const options: GooglePropertyOption[] = [];
    let pageToken: string | undefined;
    do {
      const query = new URLSearchParams({ pageSize: '200', ...(pageToken ? { pageToken } : {}) });
      const page = summarySchema.parse(await googleJson(this.accessToken, `${ANALYTICS_ADMIN}/accountSummaries?${query.toString()}`));
      for (const account of page.accountSummaries) {
        for (const property of account.propertySummaries)
          options.push({ connectionId, propertyId: property.property, name: property.displayName, detail: account.displayName });
      }
      pageToken = page.nextPageToken;
    } while (pageToken);
    return options;
  }

  /** Runs a report; with two date ranges GA4 adds a trailing "dateRange" dimension to every row. */
  async report(
    propertyId: string,
    request: {
      dateRanges: { startDate: string; endDate: string }[];
      dimensions: string[];
      metrics: string[];
      limit?: number;
      /** Keeps only rows whose dimension is one of these values. */
      onlyValues?: { dimension: string; values: string[] };
    },
  ): Promise<ReportRow[]> {
    const body = {
      dateRanges: request.dateRanges,
      dimensions: request.dimensions.map((name) => ({ name })),
      metrics: request.metrics.map((name) => ({ name })),
      limit: request.limit ?? 1000,
      keepEmptyRows: false,
      ...(request.onlyValues
        ? { dimensionFilter: { filter: { fieldName: request.onlyValues.dimension, inListFilter: { values: request.onlyValues.values } } } }
        : {}),
    };
    const parsed = runReportSchema.parse(await googleJson(this.accessToken, `${ANALYTICS_DATA}/${propertyId}:runReport`, { method: 'POST', body }));
    return parsed.rows.map((row) => ({
      dimensions: row.dimensionValues.map((value) => value.value),
      metrics: row.metricValues.map((value) => Number(value.value) || 0),
    }));
  }
}

const searchAnalyticsSchema = z.object({
  rows: z
    .array(z.object({ keys: z.array(z.string()).default([]), clicks: z.number(), impressions: z.number(), ctr: z.number(), position: z.number() }))
    .default([]),
});

export type SearchAnalyticsRow = z.infer<typeof searchAnalyticsSchema>['rows'][number];

export type SearchAnalyticsRequest = {
  startDate: string;
  endDate: string;
  dimensions: string[];
  rowLimit: number;
  startRow?: number;
  dimensionFilterGroups?: { filters: { dimension: string; operator: 'equals' | 'contains' | 'includingRegex'; expression: string }[] }[];
};

/** Search Console: verified sites and Search Analytics queries. */
export class SearchConsoleClient {
  constructor(private readonly accessToken: string) {}

  async sites(connectionId: string): Promise<GooglePropertyOption[]> {
    const parsed = z
      .object({ siteEntry: z.array(z.object({ siteUrl: z.string(), permissionLevel: z.string() })).default([]) })
      .parse(await googleJson(this.accessToken, `${SEARCH_CONSOLE}/sites`));
    return parsed.siteEntry
      .filter((site) => site.permissionLevel !== 'siteUnverifiedUser')
      .map((site) => ({
        connectionId,
        propertyId: site.siteUrl,
        name: site.siteUrl.replace(/^sc-domain:/, ''),
        detail: site.siteUrl.startsWith('sc-domain:') ? 'Domain property' : 'URL-prefix property',
      }));
  }

  async query(siteUrl: string, request: SearchAnalyticsRequest): Promise<SearchAnalyticsRow[]> {
    const url = `${SEARCH_CONSOLE}/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`;
    return searchAnalyticsSchema.parse(await googleJson(this.accessToken, url, { method: 'POST', body: { ...request, dataState: 'final' } })).rows;
  }
}
