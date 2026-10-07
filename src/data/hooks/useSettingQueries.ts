'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { SettingDefinition, SettingValue } from '@/domain/settings/SettingDefinition';
import { useRepositories } from '../DataProvider';

const settingKey = (definition: SettingDefinition, ownerId: string) => [definition.scope, ownerId, 'setting', definition.key] as const;

/**
 * A typed setting with optimistic saving: the UI updates immediately, the change is persisted,
 * and it rolls back (with the error logged) if saving fails.
 */
export function useSetting<TDefinition extends SettingDefinition>(definition: TDefinition, ownerId: string) {
  const repositories = useRepositories();
  const queryClient = useQueryClient();
  const key = settingKey(definition, ownerId);

  const query = useQuery({ queryKey: key, queryFn: () => repositories.settings.load(definition, ownerId) });

  const mutation = useMutation({
    mutationKey: ['setting', definition.key],
    mutationFn: (value: SettingValue<TDefinition>) => repositories.settings.save(definition, ownerId, value),
    onMutate: async (value) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<SettingValue<TDefinition>>(key);
      queryClient.setQueryData(key, value);
      return { previous };
    },
    onError: (_error, _value, context) => queryClient.setQueryData(key, context?.previous),
  });

  return {
    value: (query.data ?? definition.defaultValue) as SettingValue<TDefinition>,
    isLoading: query.isPending,
    save: (value: SettingValue<TDefinition>, callbacks?: { onSuccess?: () => void; onError?: () => void }) => mutation.mutate(value, callbacks),
    isSaving: mutation.isPending,
  };
}
