'use client';

import { useState } from 'react';
import { Button, Card, DataTable, Select, Text, TextInput, type DataTableColumn } from '@/components/ui';
import { useAuditPagesQuery } from '@/data/hooks/useSiteAuditQueries';
import type { AuditPage, AuditPageFilter } from '@/domain/siteAudit/siteAudit';
import { formatNumber } from '@/lib/format/formatters';
import { useDebouncedValue } from '@/lib/hooks/useDebouncedValue';
import { classNames } from '@/lib/ui/classNames';
import styles from './AuditPagesTab.module.scss';

const PAGE_SIZE = 50;
const SEARCH_DELAY_MS = 300;

const FILTERS: readonly { value: AuditPageFilter; label: string }[] = [
  { value: 'all', label: 'All pages' },
  { value: 'issues', label: 'With errors or warnings' },
  { value: 'broken', label: 'Broken (4XX, 5XX, failed)' },
  { value: 'redirects', label: 'Redirects (3XX)' },
  { value: 'noindex', label: 'Not indexable' },
];

const COLUMNS: readonly DataTableColumn<AuditPage>[] = [
  {
    key: 'url',
    header: 'Page',
    width: 'minmax(260px, 3fr)',
    render: (page) => (
      <span className={styles.page}>
        <a href={page.url} target="_blank" rel="noopener noreferrer nofollow" className={styles.url}>
          {page.url}
        </a>
        {page.title ? <span className={styles.title}>{page.title}</span> : null}
      </span>
    ),
  },
  { key: 'status', header: 'Status', width: '70px', render: (page) => <StatusCode code={page.statusCode} /> },
  { key: 'issues', header: 'Issues', width: '110px', render: (page) => <IssueCounts page={page} /> },
  { key: 'depth', header: 'Depth', width: '60px', align: 'end', render: (page) => (page.depth === null ? '—' : page.depth) },
  { key: 'inlinks', header: 'Inlinks', width: '70px', align: 'end', render: (page) => formatNumber(page.inlinks) },
  { key: 'words', header: 'Words', width: '70px', align: 'end', render: (page) => (page.wordCount ? formatNumber(page.wordCount) : '—') },
  { key: 'speed', header: 'Response', width: '80px', align: 'end', render: (page) => (page.responseMs ? `${formatNumber(page.responseMs)} ms` : '—') },
];

/** Every page the crawl reached, filterable and searchable, worst first. */
export function AuditPagesTab({ clientId, auditId }: { clientId: string; auditId: string }) {
  const [filter, setFilter] = useState<AuditPageFilter>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const settledSearch = useDebouncedValue(search, SEARCH_DELAY_MS);
  const query = useAuditPagesQuery(clientId, auditId, { filter, search: settledSearch, page, pageSize: PAGE_SIZE });
  const total = query.data?.total ?? 0;
  const lastPage = Math.max(0, Math.ceil(total / PAGE_SIZE) - 1);

  return (
    <div className={styles.tab}>
      <div className={styles.toolbar}>
        <TextInput
          type="search"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(0);
          }}
          placeholder="Search URLs"
          aria-label="Search URLs"
          className={styles.search}
        />
        <Select
          aria-label="Show"
          options={FILTERS}
          value={filter}
          onChange={(next) => {
            setFilter(next);
            setPage(0);
          }}
        />
      </div>
      <Card padding="list" stacked={false}>
        <DataTable
          label="Crawled pages"
          columns={COLUMNS}
          rows={query.data?.pages ?? []}
          rowKey={(row) => row.url}
          minWidth={820}
          emptyMessage={query.isPending ? 'Loading pages…' : 'No pages match.'}
        />
      </Card>
      <div className={styles.pager}>
        <Text variant="caption">
          {total ? `${formatNumber(page * PAGE_SIZE + 1)}–${formatNumber(Math.min(total, (page + 1) * PAGE_SIZE))} of ${formatNumber(total)}` : ''}
        </Text>
        <div className={styles.pagerButtons}>
          <Button size="sm" onClick={() => setPage((current) => current - 1)} disabled={page === 0}>
            Previous
          </Button>
          <Button size="sm" onClick={() => setPage((current) => current + 1)} disabled={page >= lastPage}>
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}

function StatusCode({ code }: { code: number }) {
  const tone = code === 0 || code >= 400 ? styles.bad : code >= 300 ? styles.redirect : styles.ok;
  return <span className={classNames(styles.status, tone)}>{code || 'Failed'}</span>;
}

function IssueCounts({ page }: { page: AuditPage }) {
  if (!page.errorCount && !page.warningCount && !page.noticeCount) return <span className={styles.clean}>None</span>;
  return (
    <span className={styles.counts}>
      {page.errorCount ? (
        <span className={classNames(styles.countPill, styles.errorPill)} title="Errors">
          {page.errorCount}
        </span>
      ) : null}
      {page.warningCount ? (
        <span className={classNames(styles.countPill, styles.warningPill)} title="Warnings">
          {page.warningCount}
        </span>
      ) : null}
      {page.noticeCount ? (
        <span className={classNames(styles.countPill, styles.noticePill)} title="Notices">
          {page.noticeCount}
        </span>
      ) : null}
    </span>
  );
}
