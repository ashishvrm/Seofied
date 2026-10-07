'use client';

import { useMutation, useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query';
import type { BusinessListing, NewBusinessListing } from '@/domain/businessProfiles/businessListings';
import type { BusinessPost, NewBusinessPost } from '@/domain/businessProfiles/businessPosts';
import type { BusinessQuestion } from '@/domain/businessProfiles/businessQuestions';
import type { LocationProfile, ProfileEdit } from '@/domain/businessProfiles/locationProfile';
import type { NewReplyRule, ReplyRule } from '@/domain/businessProfiles/replyRules';
import type { NewReviewRequestCampaign, ReviewRequestCampaign, ReviewRequestStatus } from '@/domain/businessProfiles/reviewRequests';
import type { Review } from '@/domain/businessProfiles/reviews';
import { useRepositories } from '../DataProvider';
import { queryKeys } from '../queryKeys';
import { useOptimisticListMutation } from './useOptimisticListMutation';

const profilesKey = (clientId: string) => [...queryKeys.client(clientId), 'businessProfiles'] as const;
export const reviewsKey = (clientId: string) => [...profilesKey(clientId), 'reviews'] as const;
export const businessListingsKey = (clientId: string) => [...profilesKey(clientId), 'listings'] as const;
export const businessPostsKey = (clientId: string) => [...profilesKey(clientId), 'posts'] as const;
export const businessQuestionsKey = (clientId: string) => [...profilesKey(clientId), 'questions'] as const;
export const reviewRequestsKey = (clientId: string) => [...profilesKey(clientId), 'reviewRequests'] as const;
export const replyRulesKey = (clientId: string) => [...profilesKey(clientId), 'replyRules'] as const;
export const locationProfilesKey = (clientId: string) => [...profilesKey(clientId), 'locationProfiles'] as const;

export function useReviewsQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: reviewsKey(clientId), queryFn: () => repositories.reviews.list(clientId) });
}

export function useBusinessListingsQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: businessListingsKey(clientId), queryFn: () => repositories.businessListings.list(clientId) });
}

export function useBusinessPostsQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: businessPostsKey(clientId), queryFn: () => repositories.businessPosts.list(clientId) });
}

export function useBusinessQuestionsQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: businessQuestionsKey(clientId), queryFn: () => repositories.businessQuestions.list(clientId) });
}

export function useReviewRequestsQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: reviewRequestsKey(clientId), queryFn: () => repositories.reviewRequests.list(clientId) });
}

export function useReplyRulesQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: replyRulesKey(clientId), queryFn: () => repositories.replyRules.list(clientId) });
}

export function useLocationProfilesQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: locationProfilesKey(clientId), queryFn: () => repositories.locationProfiles.list(clientId) });
}

/** Writes one saved row back into a cached list (replacing it, or adding it when new). */
function useCacheWriter() {
  const queryClient = useQueryClient();
  return <TItem extends { id: string }>(key: QueryKey, saved: TItem, placement: 'start' | 'end' = 'end') =>
    queryClient.setQueryData<TItem[]>(key, (items = []) =>
      items.some((item) => item.id === saved.id)
        ? items.map((item) => (item.id === saved.id ? saved : item))
        : placement === 'start'
          ? [saved, ...items]
          : [...items, saved],
    );
}

/** Every change the Business profiles screen makes. Unanswered-review counts feed the sidebar badge. */
export function useBusinessProfileMutations(clientId: string) {
  const repositories = useRepositories();
  const queryClient = useQueryClient();
  const writeToCache = useCacheWriter();
  const refreshWorkload = () => queryClient.invalidateQueries({ queryKey: queryKeys.clientWorkload(clientId) });

  const postReply = useMutation({
    mutationKey: ['reviews', 'postReply'],
    mutationFn: ({ reviewId, text }: { reviewId: string; text: string }) => repositories.reviews.postReply(reviewId, text),
    onSuccess: (review: Review) => {
      writeToCache(reviewsKey(clientId), review);
      void refreshWorkload();
    },
  });

  const submitDraft = useMutation({
    mutationKey: ['reviews', 'submitDraft'],
    mutationFn: ({ reviewId, text }: { reviewId: string; text: string }) => repositories.reviews.submitDraft(reviewId, text),
    onSuccess: (review: Review) => writeToCache(reviewsKey(clientId), review),
  });

  const addListing = useMutation({
    mutationKey: ['businessListings', 'add'],
    mutationFn: ({ listing, position }: { listing: NewBusinessListing; position: number }) => repositories.businessListings.add(clientId, listing, position),
    onSuccess: (listing: BusinessListing) => writeToCache(businessListingsKey(clientId), listing),
  });

  const removeListing = useOptimisticListMutation<BusinessListing, string>({
    queryKey: businessListingsKey(clientId),
    mutationKey: ['businessListings', 'remove'],
    mutationFn: (listingId) => repositories.businessListings.remove(listingId),
    applyOptimistically: (listings, listingId) => listings.filter((listing) => listing.id !== listingId),
  });

  const createPost = useMutation({
    mutationKey: ['businessPosts', 'create'],
    mutationFn: (post: NewBusinessPost) => repositories.businessPosts.create(clientId, post),
    onSuccess: (post: BusinessPost) => writeToCache(businessPostsKey(clientId), post, 'start'),
  });

  const removePost = useOptimisticListMutation<BusinessPost, string>({
    queryKey: businessPostsKey(clientId),
    mutationKey: ['businessPosts', 'remove'],
    mutationFn: (postId) => repositories.businessPosts.remove(postId),
    applyOptimistically: (posts, postId) => posts.filter((post) => post.id !== postId),
  });

  const answerQuestion = useMutation({
    mutationKey: ['businessQuestions', 'answer'],
    mutationFn: ({ questionId, answer }: { questionId: string; answer: string }) => repositories.businessQuestions.answer(questionId, answer),
    onSuccess: (question: BusinessQuestion) => writeToCache(businessQuestionsKey(clientId), question),
  });

  const addOwnerQuestions = useMutation({
    mutationKey: ['businessQuestions', 'addOwnerQuestions'],
    mutationFn: (questions: readonly { question: string; answer: string; locationId: string | null }[]) =>
      repositories.businessQuestions.addOwnerQuestions(clientId, questions),
    onSuccess: (added: BusinessQuestion[]) => added.forEach((question) => writeToCache(businessQuestionsKey(clientId), question, 'start')),
  });

  const createReviewRequest = useMutation({
    mutationKey: ['reviewRequests', 'create'],
    mutationFn: ({ campaign, status }: { campaign: NewReviewRequestCampaign; status: ReviewRequestStatus }) =>
      repositories.reviewRequests.create(clientId, campaign, status),
    onSuccess: (campaign: ReviewRequestCampaign) => writeToCache(reviewRequestsKey(clientId), campaign),
  });

  const setReviewRequestStatus = useOptimisticListMutation<ReviewRequestCampaign, { campaignId: string; status: ReviewRequestStatus }>({
    queryKey: reviewRequestsKey(clientId),
    mutationKey: ['reviewRequests', 'setStatus'],
    mutationFn: ({ campaignId, status }) => repositories.reviewRequests.setStatus(campaignId, status),
    applyOptimistically: (campaigns, { campaignId, status }) => campaigns.map((campaign) => (campaign.id === campaignId ? { ...campaign, status } : campaign)),
  });

  const createReplyRule = useMutation({
    mutationKey: ['replyRules', 'create'],
    mutationFn: ({ rule, position }: { rule: NewReplyRule; position: number }) => repositories.replyRules.create(clientId, rule, position),
    onSuccess: (rule: ReplyRule) => writeToCache(replyRulesKey(clientId), rule),
  });

  const setReplyRuleEnabled = useOptimisticListMutation<ReplyRule, { ruleId: string; isEnabled: boolean }>({
    queryKey: replyRulesKey(clientId),
    mutationKey: ['replyRules', 'setEnabled'],
    mutationFn: ({ ruleId, isEnabled }) => repositories.replyRules.setEnabled(ruleId, isEnabled),
    applyOptimistically: (rules, { ruleId, isEnabled }) => rules.map((rule) => (rule.id === ruleId ? { ...rule, isEnabled } : rule)),
  });

  const removeReplyRule = useOptimisticListMutation<ReplyRule, string>({
    queryKey: replyRulesKey(clientId),
    mutationKey: ['replyRules', 'remove'],
    mutationFn: (ruleId) => repositories.replyRules.remove(ruleId),
    applyOptimistically: (rules, ruleId) => rules.filter((rule) => rule.id !== ruleId),
  });

  const saveProfile = useMutation({
    mutationKey: ['locationProfiles', 'save'],
    mutationFn: ({ locationId, edit }: { locationId: string; edit: ProfileEdit }) => repositories.locationProfiles.save(locationId, edit),
    onSuccess: (profile: LocationProfile) =>
      queryClient.setQueryData<LocationProfile[]>(locationProfilesKey(clientId), (profiles = []) =>
        profiles.map((existing) => (existing.locationId === profile.locationId ? profile : existing)),
      ),
  });

  return {
    postReply,
    submitDraft,
    addListing,
    removeListing,
    createPost,
    removePost,
    answerQuestion,
    addOwnerQuestions,
    createReviewRequest,
    setReviewRequestStatus,
    createReplyRule,
    setReplyRuleEnabled,
    removeReplyRule,
    saveProfile,
  };
}
