'use client';

import { useState } from 'react';
import { QueryBoundary } from '@/components/data/QueryBoundary';
import { Accent, Button, Page, ScreenHero, SegmentedControl, Select, Text } from '@/components/ui';
import { useLocationsQuery } from '@/data/hooks/useCitationQueries';
import {
  useBusinessListingsQuery,
  useBusinessPostsQuery,
  useBusinessQuestionsQuery,
  useLocationProfilesQuery,
  useReplyRulesQuery,
  useReviewRequestsQuery,
  useReviewsQuery,
} from '@/data/hooks/useBusinessProfileQueries';
import { useDatasetQuery } from '@/data/hooks/useDatasetQueries';
import { useSetting } from '@/data/hooks/useSettingQueries';
import { attentionItems, weightedRating } from '@/domain/businessProfiles/attentionItems';
import { reviewWidgetSetting } from '@/domain/businessProfiles/reviewWidget';
import type { BusinessLocation } from '@/domain/citations/citations';
import { performanceForLocation, profilePerformanceDataset } from '@/domain/datasets/businessProfileDatasets';
import { reviewRatingTrendDataset } from '@/domain/datasets/localDatasets';
import { pluralize } from '@/lib/format/formatters';
import { useUrlTab } from '@/lib/hooks/useUrlTab';
import { IntegrationBanner } from '../integrations/IntegrationBanner';
import { useActiveClient } from '../workspace/ActiveClientProvider';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import { AutoRepliesTab } from './components/AutoRepliesTab';
import { AddListingDialog, ListingsTab } from './components/ListingsTab';
import { PostsTab } from './components/PostsTab';
import { ProfileOverviewTab } from './components/ProfileOverviewTab';
import { ProfileTab } from './components/ProfileTab';
import { QuestionsTab } from './components/QuestionsTab';
import { ReviewRequestsTab } from './components/ReviewRequestsTab';
import { ReviewsTab } from './components/ReviewsTab';
import { WidgetTab } from './components/WidgetTab';
import styles from './BusinessProfilesScreen.module.scss';
import { useBusinessProfileActions } from './useBusinessProfileActions';

const TABS = [
  { value: 'overview', label: 'Overview' },
  { value: 'listings', label: 'Listings' },
  { value: 'reviews', label: 'Reviews' },
  { value: 'auto', label: 'Auto-replies' },
  { value: 'requests', label: 'Review requests' },
  { value: 'posts', label: 'Posts' },
  { value: 'qna', label: 'Q&A' },
  { value: 'profile', label: 'Profile' },
  { value: 'widget', label: 'Widget' },
] as const;

const ALL_LOCATIONS = 'all';

/** Tabs whose settings cover the whole client rather than one location. */
const ALL_LOCATION_TABS = new Set<string>(['auto', 'requests', 'widget']);

/** Profiles, reviews, posts and Q&A for every location in one place, with AI-drafted replies the team approves. */
export function BusinessProfilesScreen() {
  const client = useActiveClient();
  const locationsQuery = useLocationsQuery(client.id);
  return (
    <Page>
      <QueryBoundary query={locationsQuery} loadingMessage="Loading locations…">
        {(locations) => <BusinessProfiles locations={locations} />}
      </QueryBoundary>
    </Page>
  );
}

function BusinessProfiles({ locations }: { locations: BusinessLocation[] }) {
  const client = useActiveClient();
  const { permissions } = useWorkspace();
  const canEdit = permissions.canEditClientData;
  const [tab, openTab] = useUrlTab(TABS);
  const [scope, setScope] = useState(ALL_LOCATIONS);
  const [isAddingListing, setIsAddingListing] = useState(false);
  const actions = useBusinessProfileActions();

  const reviewsQuery = useReviewsQuery(client.id);
  const listingsQuery = useBusinessListingsQuery(client.id);
  const postsQuery = useBusinessPostsQuery(client.id);
  const questionsQuery = useBusinessQuestionsQuery(client.id);
  const requestsQuery = useReviewRequestsQuery(client.id);
  const rulesQuery = useReplyRulesQuery(client.id);
  const profilesQuery = useLocationProfilesQuery(client.id);
  const performance = useDatasetQuery(profilePerformanceDataset, client.id).data?.value;
  const ratingTrend = useDatasetQuery(reviewRatingTrendDataset, client.id).data?.value;
  const widget = useSetting(reviewWidgetSetting, client.id);

  const locationId = scope === ALL_LOCATIONS ? null : scope;
  const inScope = <TItem extends { locationId: string | null }>(items: readonly TItem[] | undefined, includeAllLocations = false) =>
    (items ?? []).filter((item) => !locationId || item.locationId === locationId || (includeAllLocations && item.locationId === null));
  const locationName = (id: string | null) => locations.find((location) => location.id === id)?.name ?? 'All locations';

  const listings = inScope(listingsQuery.data);
  const reviews = inScope(reviewsQuery.data);
  const scopedPerformance = performance ? performanceForLocation(performance, locationId) : undefined;
  const callsKpi = scopedPerformance?.kpis.find((kpi) => kpi.key === 'calls');

  return (
    <>
      <ScreenHero
        eyebrow="Business profiles"
        context={
          locationId ? `Google Business Profile · ${locationName(locationId)}` : `Google Business Profile · all ${pluralize(locations.length, 'location')}`
        }
        title={
          callsKpi?.change ? (
            <>
              Calls from Google{locationId ? ` to ${locationName(locationId)}` : ''} are {callsKpi.change > 0 ? 'up' : 'down'}{' '}
              <Accent>{Math.abs(callsKpi.change)}%</Accent> this month.
            </>
          ) : (
            <>
              Every profile, review and post <Accent>in one place.</Accent>
            </>
          )
        }
        description="Profiles, reviews, posts and Q&A for every location in one place — with AI-drafted replies your team approves."
      >
        <div className={styles.heroControls}>
          <Select
            aria-label="Location"
            options={[{ value: ALL_LOCATIONS, label: 'All locations' }, ...locations.map((location) => ({ value: location.id, label: location.name }))]}
            value={scope}
            onChange={setScope}
          />
          {canEdit ? (
            <Button onClick={() => setIsAddingListing(true)} disabled={locations.length === 0}>
              + Add listing
            </Button>
          ) : null}
        </div>
      </ScreenHero>

      <IntegrationBanner providerKey="google_business_profile">
        Connect Google Business Profile to sync listings, reviews and replies automatically.
      </IntegrationBanner>

      <SegmentedControl options={TABS} value={tab} onChange={openTab} label="Business profiles view" />
      {locationId && ALL_LOCATION_TABS.has(tab) ? (
        <Text variant="caption">These settings apply to every location, not only {locationName(locationId)}.</Text>
      ) : null}

      {tab === 'overview' ? (
        <ProfileOverviewTab
          performance={scopedPerformance ?? undefined}
          scopeLabel={locationId ? locationName(locationId) : null}
          listings={listings}
          attention={attentionItems({
            reviews,
            questions: inScope(questionsQuery.data),
            profiles: inScope(profilesQuery.data),
            listings,
            locationName,
          })}
          locationName={locationName}
          onOpenTab={openTab}
        />
      ) : null}

      {tab === 'listings' ? (
        <QueryBoundary query={listingsQuery} loadingMessage="Loading listings…">
          {() => <ListingsTab listings={listings} locationName={locationName} canEdit={canEdit} onAdd={() => setIsAddingListing(true)} actions={actions} />}
        </QueryBoundary>
      ) : null}

      {tab === 'reviews' ? (
        <QueryBoundary query={reviewsQuery} loadingMessage="Loading reviews…">
          {() => (
            <ReviewsTab
              reviews={reviews}
              locationName={locationName}
              ratingTrend={ratingTrend}
              canEdit={canEdit}
              canApprove={permissions.canApproveReviewReplies}
              actions={actions}
            />
          )}
        </QueryBoundary>
      ) : null}

      {tab === 'auto' ? (
        <QueryBoundary query={rulesQuery} loadingMessage="Loading rules…">
          {(rules) => <AutoRepliesTab rules={rules} reviews={reviews} canEdit={canEdit} actions={actions} />}
        </QueryBoundary>
      ) : null}

      {tab === 'requests' ? (
        <QueryBoundary query={requestsQuery} loadingMessage="Loading campaigns…">
          {(campaigns) => <ReviewRequestsTab campaigns={campaigns} businessName={client.name} canEdit={canEdit} actions={actions} />}
        </QueryBoundary>
      ) : null}

      {tab === 'posts' ? (
        <QueryBoundary query={postsQuery} loadingMessage="Loading posts…">
          {(posts) => <PostsTab posts={inScope(posts, true)} locations={locations} locationName={locationName} canEdit={canEdit} actions={actions} />}
        </QueryBoundary>
      ) : null}

      {tab === 'qna' ? (
        <QueryBoundary query={questionsQuery} loadingMessage="Loading questions…">
          {(questions) => (
            <QuestionsTab questions={inScope(questions, true)} scopeLocationId={locationId} locationName={locationName} canEdit={canEdit} actions={actions} />
          )}
        </QueryBoundary>
      ) : null}

      {tab === 'profile' ? (
        <QueryBoundary query={profilesQuery} loadingMessage="Loading profiles…">
          {(profiles) => (
            <ProfileTab
              key={locationId ?? ALL_LOCATIONS}
              profiles={profiles}
              locationName={locationName}
              initialLocationId={locationId}
              client={client}
              canEdit={canEdit}
              actions={actions}
            />
          )}
        </QueryBoundary>
      ) : null}

      {tab === 'widget' ? (
        <WidgetTab
          businessName={client.name}
          reviews={reviews}
          rating={weightedRating(listings)}
          reviewCount={listings.reduce((sum, listing) => sum + listing.reviewCount, 0)}
          settings={widget.value}
          canEdit={canEdit}
          onChange={widget.save}
        />
      ) : null}

      <AddListingDialog
        isOpen={isAddingListing}
        locations={locations}
        isSaving={actions.isSaving.listing}
        onAdd={(listing) => actions.addListing(listing, listingsQuery.data?.length ?? 0, { onDone: () => setIsAddingListing(false) })}
        onClose={() => setIsAddingListing(false)}
      />
    </>
  );
}
