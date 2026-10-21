'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { PostInput } from '../repositories/SocialRepository';
import { useRepositories } from '../DataProvider';
import { queryKeys } from '../queryKeys';

const socialKeys = {
  accounts: (clientId: string) => [...queryKeys.client(clientId), 'socialAccounts'] as const,
  posts: (clientId: string) => [...queryKeys.client(clientId), 'socialPosts'] as const,
};

/** While a post publishes, the list polls so results appear on their own. */
const PUBLISHING_POLL_MS = 5_000;

export function useSocialAccountsQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: socialKeys.accounts(clientId), queryFn: () => repositories.social.accounts(clientId) });
}

export function useSocialPostsQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({
    queryKey: socialKeys.posts(clientId),
    queryFn: () => repositories.social.posts(clientId),
    refetchInterval: (query) => (query.state.data?.some((post) => post.status === 'publishing' || post.status === 'scheduled') ? PUBLISHING_POLL_MS : false),
  });
}

export function useSocialMutations(clientId: string) {
  const repositories = useRepositories();
  const queryClient = useQueryClient();
  const refreshPosts = () => queryClient.invalidateQueries({ queryKey: socialKeys.posts(clientId) });

  const savePost = useMutation({
    mutationKey: ['social', 'savePost'],
    mutationFn: ({ postId, input }: { postId: string | null; input: PostInput }) => repositories.social.savePost(clientId, postId, input),
    onSettled: refreshPosts,
  });
  const schedule = useMutation({
    mutationKey: ['social', 'schedule'],
    mutationFn: ({ postId, scheduledAt }: { postId: string; scheduledAt: string | null }) => repositories.social.setSchedule(postId, scheduledAt),
    onSettled: refreshPosts,
  });
  const requestReview = useMutation({
    mutationKey: ['social', 'requestReview'],
    mutationFn: (postId: string) => repositories.social.createReviewLink(postId),
    onSettled: refreshPosts,
  });
  const deletePost = useMutation({
    mutationKey: ['social', 'deletePost'],
    mutationFn: (postId: string) => repositories.social.deletePost(postId),
    onSettled: refreshPosts,
  });
  const uploadImage = useMutation({ mutationKey: ['social', 'uploadImage'], mutationFn: (file: File) => repositories.social.uploadImage(clientId, file) });
  const disconnect = useMutation({
    mutationKey: ['social', 'disconnect'],
    mutationFn: (accountId: string) => repositories.social.disconnect(accountId),
    onSettled: () => Promise.all([queryClient.invalidateQueries({ queryKey: socialKeys.accounts(clientId) }), refreshPosts()]),
  });

  return { savePost, schedule, requestReview, deletePost, uploadImage, disconnect };
}
