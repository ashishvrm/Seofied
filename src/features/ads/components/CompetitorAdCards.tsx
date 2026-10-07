import { Accent, Card, CardTitle, Text } from '@/components/ui';
import type { CompetitorAd } from '@/domain/datasets/adDatasets';
import { formatShortDate } from '@/lib/format/formatters';
import styles from './CompetitorAdCards.module.scss';

/** Competitors' live ads, styled like a search result so the copy reads as searchers see it. */
export function CompetitorAdCards({ ads }: { ads: readonly CompetitorAd[] }) {
  return (
    <section className={styles.section} aria-labelledby="competitor-ads-title">
      <CardTitle id="competitor-ads-title">
        Ads they’re <Accent>running</Accent>
      </CardTitle>
      <div className={styles.grid}>
        {ads.map((ad) => (
          <Card key={`${ad.domain}-${ad.headline}`} as="article">
            <div className={styles.meta}>
              <Text variant="meta">Sponsored · {ad.domain}</Text>
              <Text variant="meta">Since {formatShortDate(ad.firstSeen)}</Text>
            </div>
            <h3 className={styles.headline}>{ad.headline}</h3>
            <p className={styles.description}>{ad.description}</p>
            <Text variant="caption">On “{ad.keyword}”</Text>
          </Card>
        ))}
      </div>
    </section>
  );
}
