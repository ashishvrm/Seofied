'use client';

import { useToast } from '@/components/ui';
import { useBusinessProfileMutations } from '@/data/hooks/useBusinessProfileQueries';
import { useTaskMutations, useTasksQuery } from '@/data/hooks/useTaskQueries';
import type { NewBusinessListing } from '@/domain/businessProfiles/businessListings';
import type { NewBusinessPost } from '@/domain/businessProfiles/businessPosts';
import type { ProfileEdit } from '@/domain/businessProfiles/locationProfile';
import type { NewReplyRule } from '@/domain/businessProfiles/replyRules';
import type { NewReviewRequestCampaign, ReviewRequestStatus } from '@/domain/businessProfiles/reviewRequests';
import { approvalTaskTitle, type Review } from '@/domain/businessProfiles/reviews';
import type { FaqDraft, ProfileWritingRequest } from '@/domain/businessProfiles/writingRequests';
import { routes } from '@/domain/navigation/routes';
import { ApiRequestError } from '@/lib/http/ApiClient';
import { pluralize } from '@/lib/format/formatters';
import { useActiveClient } from '../workspace/ActiveClientProvider';
import { useWorkActions } from '../workspace/useWorkActions';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import { businessProfileApi } from './businessProfileApi';

type Callbacks = { onDone?: () => void };

/** Every change on the Business profiles screen, each confirmed with a toast. */
export function useBusinessProfileActions() {
  const client = useActiveClient();
  const { showToast } = useToast();
  const { addTask } = useWorkActions();
  const { session } = useWorkspace();
  const mutations = useBusinessProfileMutations(client.id);
  const tasksQuery = useTasksQuery(client.id);
  const taskMutations = useTaskMutations(client.id, session.user.userId);
  const failed = () => showToast('That didn’t save. Please try again.');
  const succeed = (message: string, callbacks?: Callbacks) => () => {
    showToast(message);
    callbacks?.onDone?.();
  };

  /** AI text for a reply, post, description or answer; errors surface as a toast and resolve to null. */
  const write = async (request: Exclude<ProfileWritingRequest, { kind: 'faqs' }>): Promise<string | null> => {
    try {
      const result = await businessProfileApi.write(client.id, request);
      return result.kind === 'text' ? result.text : null;
    } catch (error) {
      showToast(error instanceof ApiRequestError ? error.message : 'The AI couldn’t write that right now. Please try again.');
      return null;
    }
  };

  const writeFaqs = async (locationId: string | null): Promise<FaqDraft[]> => {
    try {
      const result = await businessProfileApi.write(client.id, { kind: 'faqs', locationId });
      return result.kind === 'faqs' ? result.faqs : [];
    } catch (error) {
      showToast(error instanceof ApiRequestError ? error.message : 'The AI couldn’t write FAQs right now. Please try again.');
      return [];
    }
  };

  /** Posting a reply that was awaiting sign-off also completes its approval task. */
  const postReply = (review: Review, text: string, callbacks?: Callbacks) =>
    mutations.postReply.mutate(
      { reviewId: review.id, text },
      {
        onSuccess: () => {
          const approvalTask = (tasksQuery.data ?? []).find((task) => !task.completedAt && task.title === approvalTaskTitle(review));
          if (approvalTask) taskMutations.setCompleted.mutate({ taskId: approvalTask.id, isCompleted: true });
          succeed(`Reply posted to ${review.platform}.`, callbacks)();
        },
        onError: failed,
      },
    );

  /** Saves the draft and gives an approver a task, so the reply isn't forgotten. */
  const sendForApproval = (review: Review, text: string, callbacks?: Callbacks) =>
    mutations.submitDraft.mutate(
      { reviewId: review.id, text },
      {
        onSuccess: () => {
          addTask(
            { title: approvalTaskTitle(review), area: 'gbp', priority: review.rating <= 2 ? 'high' : 'medium' },
            'Sent for approval — an approver has a task to post it.',
          );
          callbacks?.onDone?.();
        },
        onError: failed,
      },
    );

  const addListing = (listing: NewBusinessListing, position: number, callbacks?: Callbacks) =>
    mutations.addListing.mutate(
      { listing, position },
      { onSuccess: succeed(`${listing.name} added. Google verifies new listings by postcard, phone or video.`, callbacks), onError: failed },
    );

  const disconnectListing = (listingId: string, name: string) =>
    mutations.removeListing.mutate(listingId, { onSuccess: () => showToast(`${name} disconnected. Its profile on Google is unchanged.`), onError: failed });

  const savePost = (post: NewBusinessPost, callbacks?: Callbacks) =>
    mutations.createPost.mutate(post, {
      onSuccess: succeed(post.status === 'draft' ? 'Post saved as a draft.' : 'Post scheduled.', callbacks),
      onError: failed,
    });

  const deletePost = (postId: string) => mutations.removePost.mutate(postId, { onSuccess: () => showToast('Post deleted.'), onError: failed });

  const answerQuestion = (questionId: string, answer: string, callbacks?: Callbacks) =>
    mutations.answerQuestion.mutate({ questionId, answer }, { onSuccess: succeed('Answer saved.', callbacks), onError: failed });

  const addFaqs = (faqs: readonly FaqDraft[], locationId: string | null, callbacks?: Callbacks) =>
    mutations.addOwnerQuestions.mutate(
      faqs.map((faq) => ({ ...faq, locationId })),
      { onSuccess: succeed(`${pluralize(faqs.length, 'FAQ')} added to the profile.`, callbacks), onError: failed },
    );

  const createReviewRequest = (campaign: NewReviewRequestCampaign, status: ReviewRequestStatus, callbacks?: Callbacks) =>
    mutations.createReviewRequest.mutate(
      { campaign, status },
      {
        onSuccess: succeed(
          status === 'active' ? `“${campaign.name}” is active. Messages go out once visits sync from your CRM.` : `“${campaign.name}” saved as a draft.`,
          callbacks,
        ),
        onError: failed,
      },
    );

  const setReviewRequestStatus = (campaignId: string, status: ReviewRequestStatus) =>
    mutations.setReviewRequestStatus.mutate(
      { campaignId, status },
      { onSuccess: () => showToast(status === 'paused' ? 'Campaign paused.' : 'Campaign active.'), onError: failed },
    );

  const createReplyRule = (rule: NewReplyRule, position: number, callbacks?: Callbacks) =>
    mutations.createReplyRule.mutate({ rule, position }, { onSuccess: succeed(`Rule “${rule.name}” added.`, callbacks), onError: failed });

  const setReplyRuleEnabled = (ruleId: string, isEnabled: boolean) =>
    mutations.setReplyRuleEnabled.mutate(
      { ruleId, isEnabled },
      { onSuccess: () => showToast(isEnabled ? 'Rule turned on.' : 'Rule paused.'), onError: failed },
    );

  const deleteReplyRule = (ruleId: string) => mutations.removeReplyRule.mutate(ruleId, { onSuccess: () => showToast('Rule deleted.'), onError: failed });

  const saveProfile = (locationId: string, edit: ProfileEdit, callbacks?: Callbacks) =>
    mutations.saveProfile.mutate(
      { locationId, edit },
      { onSuccess: succeed('Profile saved. Connect Google Business Profile to sync it to Google.', callbacks), onError: failed },
    );

  return {
    write,
    writeFaqs,
    postReply,
    sendForApproval,
    addListing,
    disconnectListing,
    savePost,
    deletePost,
    answerQuestion,
    addFaqs,
    createReviewRequest,
    setReviewRequestStatus,
    createReplyRule,
    setReplyRuleEnabled,
    deleteReplyRule,
    saveProfile,
    integrationsHref: routes.settings('integrations'),
    isSaving: {
      reply: mutations.postReply.isPending || mutations.submitDraft.isPending,
      listing: mutations.addListing.isPending || mutations.removeListing.isPending,
      post: mutations.createPost.isPending,
      question: mutations.answerQuestion.isPending || mutations.addOwnerQuestions.isPending,
      reviewRequest: mutations.createReviewRequest.isPending,
      rule: mutations.createReplyRule.isPending,
      profile: mutations.saveProfile.isPending,
    },
  };
}
