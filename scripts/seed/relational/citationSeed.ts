import type { CampaignDirectoryStatus, CitationStatus } from '../../../src/domain/citations/citations';
import { DIRECTORY_CATALOG, directoryOf } from '../../../src/domain/citations/directoryCatalog';
import { DEMO_CLIENT_DATA } from '../prototype/prototypeSampleData';
import type { SeedContext } from '../SeedContext';
import { SqlJson, type SqlRow } from '../sql/SqlStatementBuilder';

const CITATION_STATUS = { Accurate: 'accurate', Pending: 'pending', Inconsistent: 'inconsistent', Duplicate: 'duplicate', Missing: 'missing' } as const;
const CAMPAIGN_TYPE = { Build: 'build', 'Clean-up': 'clean_up', Aggregators: 'aggregators' } as const;
const CAMPAIGN_STATUS = { Draft: 'draft', 'In progress': 'in_progress', Complete: 'complete' } as const;
const WEBSITE = 'halcyonhealth.com';
const BUSINESS_NAME = 'Halcyon Health';

/** How often each other location is listed correctly; the prototype only details Midtown. */
const ACCURACY_BY_LOCATION = [1, 0.6, 0.85, 0.45];
const PROBLEMS = [
  { status: 'missing', issue: 'No listing found' },
  { status: 'inconsistent', issue: 'Phone number differs from the master listing' },
  { status: 'duplicate', issue: '2 listings for this location' },
  { status: 'pending', issue: 'Submitted · verifying' },
] as const;

const CAMPAIGN_STATUS_FOR: Record<CitationStatus, CampaignDirectoryStatus> = {
  accurate: 'live',
  pending: 'submitted',
  inconsistent: 'draft',
  duplicate: 'draft',
  missing: 'draft',
};

export type SampleListing = { locationIndex: number; directoryKey: string; status: CitationStatus; issue: string };

const PRIMARY_CATEGORY = 'Telehealth service';
const DESCRIPTION =
  'Halcyon Health offers same-day online therapy, psychiatry and primary care, plus in-person visits at our Midtown clinic. In network with Aetna, Cigna and UnitedHealthcare.';
/** The prototype's Midtown hours: Mon–Thu 8–20, Fri 8–18, Sat 9–14, closed Sunday. */
const WEEK_HOURS = [
  ...['mon', 'tue', 'wed', 'thu'].map((day) => ({ day, opens: '08:00', closes: '20:00' })),
  { day: 'fri', opens: '08:00', closes: '18:00' },
  { day: 'sat', opens: '09:00', closes: '14:00' },
  { day: 'sun', closed: true },
];
const MIDTOWN_ATTRIBUTES = ['Online appointments', 'Accepts new patients', 'LGBTQ+ friendly', 'Language: Spanish', 'Telehealth'];

/** Midtown has the prototype's full profile; the other locations are partly filled in, as a real account would be. */
function sampleProfile(position: number): SqlRow {
  if (position === 0) {
    return { primary_category: PRIMARY_CATEGORY, description: DESCRIPTION, opening_hours: new SqlJson(WEEK_HOURS), attributes: MIDTOWN_ATTRIBUTES };
  }
  return {
    primary_category: PRIMARY_CATEGORY,
    description: '',
    opening_hours: new SqlJson(position === 3 ? [] : WEEK_HOURS.slice(0, 5)),
    attributes: ['Online appointments', 'Telehealth'],
  };
}

/** Deterministic pseudo-random sequence so every seed run produces the same listings. */
function seededRandom(seed: number): () => number {
  let state = seed % 233280;
  return () => {
    state = (state * 9301 + 49297) % 233280;
    return state / 233280;
  };
}

/** Halcyon Health's locations, their directory listings and citation campaigns. */
export class CitationSeed {
  constructor(
    private readonly clientId: string,
    private readonly context: SeedContext,
  ) {}

  statements(): string[] {
    return [
      this.context.sql.insert('business_locations', this.locations()),
      this.context.sql.insert('directory_listings', this.listings()),
      this.context.sql.insert('citation_campaigns', this.campaigns()),
      this.context.sql.insert('citation_campaign_directories', this.campaignDirectories()),
    ];
  }

  private locations(): SqlRow[] {
    return DEMO_CLIENT_DATA.LOCS.map(([name, address, phone], position) => ({
      id: this.context.ids.locationId(position),
      client_id: this.clientId,
      name,
      business_name: BUSINESS_NAME,
      address,
      phone,
      website: WEBSITE,
      position,
      ...sampleProfile(position),
    }));
  }

  private listings(): SqlRow[] {
    return this.sampleListings().map((listing) => ({
      client_id: this.clientId,
      location_id: this.context.ids.locationId(listing.locationIndex),
      directory_key: listing.directoryKey,
      status: listing.status,
      issue: listing.issue,
      fix_requested_at: listing.status === 'pending' ? this.context.clock.timestamp('Sep 28') : null,
      checked_at: this.context.clock.timestamp('Today'),
    }));
  }

  /** Midtown uses the prototype's audit; the other locations are generated at their own accuracy. */
  sampleListings(): SampleListing[] {
    const midtown = new Map(DEMO_CLIENT_DATA.DIRS.map(([name, , status, issue]) => [name, { status, issue }]));
    return DEMO_CLIENT_DATA.LOCS.flatMap((_, locationIndex) => {
      const random = seededRandom(locationIndex * 97 + 13);
      return DIRECTORY_CATALOG.slice(0, DEMO_CLIENT_DATA.DIRS.length).map((directory) => {
        const detailed = locationIndex === 0 ? midtown.get(directory.name) : undefined;
        const listing: { status: CitationStatus; issue: string } = detailed
          ? { status: CITATION_STATUS[detailed.status as keyof typeof CITATION_STATUS], issue: String(detailed.issue) }
          : random() < ACCURACY_BY_LOCATION[locationIndex]
            ? { status: 'accurate', issue: '' }
            : PROBLEMS[Math.floor(random() * PROBLEMS.length)];
        return { locationIndex, directoryKey: directory.key, ...listing };
      });
    });
  }

  private campaigns(): SqlRow[] {
    const locationIndex = new Map(DEMO_CLIENT_DATA.LOCS.map(([name], index) => [name, index]));
    return DEMO_CLIENT_DATA.CAMPS0.map((campaign, position) => {
      const index = locationIndex.get(campaign.loc);
      return {
        id: this.context.ids.citationCampaignId(position),
        client_id: this.clientId,
        name: campaign.n,
        location_id: index === undefined ? null : this.context.ids.locationId(index),
        location_name: campaign.loc,
        campaign_type: CAMPAIGN_TYPE[campaign.type as keyof typeof CAMPAIGN_TYPE],
        status: CAMPAIGN_STATUS[campaign.s as keyof typeof CAMPAIGN_STATUS],
        owner_initials: campaign.own,
        due_date: this.context.clock.date(campaign.due),
        position,
      };
    });
  }

  /**
   * A campaign for one location follows that location's audit (accurate → live, pending →
   * submitted, the rest still to do); aggregator pushes only cover aggregators. The multi-location
   * campaign uses the prototype's live / submitted / total counts.
   */
  private campaignDirectories(): SqlRow[] {
    const locationIndex = new Map(DEMO_CLIENT_DATA.LOCS.map(([name], index) => [name, index]));
    const listings = this.sampleListings();
    return DEMO_CLIENT_DATA.CAMPS0.flatMap((campaign, position) => {
      const index = locationIndex.get(campaign.loc);
      const entries =
        index === undefined
          ? DIRECTORY_CATALOG.slice(0, campaign.tot).map((directory, order) => ({
              directoryKey: directory.key,
              status: order < campaign.live ? 'live' : order < campaign.live + campaign.sub ? 'submitted' : 'draft',
            }))
          : listings
              .filter((listing) => listing.locationIndex === index)
              .filter((listing) => campaign.type !== 'Aggregators' || directoryOf(listing.directoryKey).category === 'Aggregator')
              .map((listing) => ({ directoryKey: listing.directoryKey, status: campaign.s === 'Draft' ? 'draft' : CAMPAIGN_STATUS_FOR[listing.status] }));
      return entries.map((entry) => ({
        client_id: this.clientId,
        campaign_id: this.context.ids.citationCampaignId(position),
        directory_key: entry.directoryKey,
        status: entry.status,
      }));
    });
  }
}
