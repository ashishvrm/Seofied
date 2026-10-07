import type { BusinessListing } from './businessListings';
import type { BusinessQuestion } from './businessQuestions';
import { WEEKDAYS, type LocationProfile } from './locationProfile';
import { LOW_RATING, reviewState, type Review } from './reviews';

export type AttentionTab = 'reviews' | 'qna' | 'profile' | 'listings';

export type AttentionItem = { message: string; tab: AttentionTab };

/** A listing rated below this is called out. */
const WEAK_RATING = 4.2;

/** What needs someone's attention across the profiles, most urgent first. */
export function attentionItems(input: {
  reviews: readonly Review[];
  questions: readonly BusinessQuestion[];
  profiles: readonly LocationProfile[];
  listings: readonly BusinessListing[];
  locationName: (locationId: string | null) => string;
}): AttentionItem[] {
  const items: AttentionItem[] = [];
  const unrepliedLow = input.reviews.filter((review) => review.rating <= LOW_RATING && reviewState(review) === 'needs_reply').length;
  if (unrepliedLow) items.push({ message: `${unrepliedLow} low-star ${unrepliedLow === 1 ? 'review needs' : 'reviews need'} a reply`, tab: 'reviews' });

  const awaitingApproval = input.reviews.filter((review) => reviewState(review) === 'awaiting_approval').length;
  if (awaitingApproval)
    items.push({ message: `${awaitingApproval} ${awaitingApproval === 1 ? 'reply is' : 'replies are'} waiting for approval`, tab: 'reviews' });

  const unanswered = input.questions.filter((question) => !question.answer).length;
  if (unanswered) items.push({ message: `${unanswered} unanswered ${unanswered === 1 ? 'question' : 'questions'}`, tab: 'qna' });

  for (const profile of input.profiles) {
    const days = new Set(profile.openingHours.map((hours) => hours.day));
    if (!WEEKDAYS.every((day) => days.has(day)))
      items.push({ message: `Opening hours incomplete for ${input.locationName(profile.locationId)}`, tab: 'profile' });
  }

  for (const listing of input.listings) {
    if (listing.status === 'pending_verification') items.push({ message: `${listing.name} is waiting for Google verification`, tab: 'listings' });
    else if (listing.reviewCount > 0 && listing.rating < WEAK_RATING)
      items.push({ message: `${listing.name} is rated ${listing.rating.toFixed(1)}`, tab: 'reviews' });
  }
  return items;
}

/** The overall rating across listings, weighted by how many reviews each has. */
export function weightedRating(listings: readonly Pick<BusinessListing, 'rating' | 'reviewCount'>[]): number | null {
  const totalReviews = listings.reduce((sum, listing) => sum + listing.reviewCount, 0);
  if (!totalReviews) return null;
  return listings.reduce((sum, listing) => sum + listing.rating * listing.reviewCount, 0) / totalReviews;
}
