import type { ReactNode } from 'react';
import { Accent } from '@/components/ui';
import type { ReportData } from '@/domain/reports/reportData';
import {
  AdsBody,
  AiAnswersBody,
  BusinessProfileBody,
  CitationsBody,
  ContentBody,
  FunnelBody,
  KpisBody,
  LinksBody,
  LocalGridBody,
  NextStepsBody,
  RankingsBody,
  ReviewsBody,
  SearchIntentBody,
  SiteHealthBody,
  SummaryBody,
  TasksBody,
  VisibilityBody,
} from './ReportWidgetBodies';
import styles from './ReportView.module.scss';

type ReportViewProps = {
  title: string;
  /** Shown top-left: the client's name (white-label) or the agency's. */
  brand: string;
  /** "Prepared by Northwind Agency", or null when white-labelled. */
  preparedBy: string | null;
  data: ReportData;
};

/** A report as the client reads it: every widget that has data, in a printable page. */
export function ReportView({ title, brand, preparedBy, data }: ReportViewProps) {
  return (
    <article className={styles.report}>
      <header className={styles.header}>
        <span className={styles.brand}>{brand}</span>
        {preparedBy ? <span className={styles.preparedBy}>Prepared by {preparedBy}</span> : null}
      </header>
      <h1 className={styles.title}>
        {title} · <Accent>{data.periodLabel}</Accent>
      </h1>
      {data.comparisonLabel ? <p className={styles.comparison}>Changes shown {data.comparisonLabel}</p> : null}

      {data.summary ? (
        <Section title="Summary">
          <SummaryBody data={data.summary} />
        </Section>
      ) : null}
      {data.kpis ? (
        <Section title="Headline numbers">
          <KpisBody data={data.kpis} />
        </Section>
      ) : null}
      {data.visibility ? (
        <Section title="Visibility vs competitors">
          <VisibilityBody data={data.visibility} />
        </Section>
      ) : null}
      {data.rankings ? (
        <Section title="Keyword gains & losses">
          <RankingsBody data={data.rankings} />
        </Section>
      ) : null}
      {data.siteHealth ? (
        <Section title="Site health">
          <SiteHealthBody data={data.siteHealth} />
        </Section>
      ) : null}
      {data.funnels?.map((funnel) => (
        <Section key={funnel.name} title={funnel.name}>
          <FunnelBody funnel={funnel} />
        </Section>
      ))}
      {data.searchIntent ? (
        <Section title="Search intent">
          <SearchIntentBody data={data.searchIntent} />
        </Section>
      ) : null}
      {data.aiAnswers ? (
        <Section title="AI answer share of voice">
          <AiAnswersBody data={data.aiAnswers} />
        </Section>
      ) : null}
      {data.businessProfile ? (
        <Section title="Business Profile actions">
          <BusinessProfileBody data={data.businessProfile} />
        </Section>
      ) : null}
      {data.reviews ? (
        <Section title="Reviews & rating">
          <ReviewsBody data={data.reviews} />
        </Section>
      ) : null}
      {data.citations ? (
        <Section title="Citation consistency">
          <CitationsBody data={data.citations} />
        </Section>
      ) : null}
      {data.localGrid ? (
        <Section title="Local rank coverage · top 3">
          <LocalGridBody data={data.localGrid} />
        </Section>
      ) : null}
      {data.links ? (
        <Section title="New & lost links">
          <LinksBody data={data.links} />
        </Section>
      ) : null}
      {data.content ? (
        <Section title="Content in progress">
          <ContentBody data={data.content} />
        </Section>
      ) : null}
      {data.ads ? (
        <Section title="Paid vs free clicks">
          <AdsBody data={data.ads} />
        </Section>
      ) : null}
      {data.tasks ? (
        <Section title="Work completed">
          <TasksBody data={data.tasks} />
        </Section>
      ) : null}
      {data.nextSteps ? (
        <Section title="Plan for next period">
          <NextStepsBody data={data.nextSteps} />
        </Section>
      ) : null}
    </article>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{title}</h2>
      {children}
    </section>
  );
}
