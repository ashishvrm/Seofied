'use client';

import { useCallback } from 'react';
import { useToast } from './ToastProvider';

const BLOCKED_MESSAGE = 'Your browser blocked copying — select the text and copy it instead.';

/** Copies text and confirms with a toast (or explains how to copy by hand when the browser refuses). */
export function useCopyToClipboard(): (text: string, confirmation: string) => Promise<void> {
  const { showToast } = useToast();
  return useCallback(
    async (text: string, confirmation: string) => {
      try {
        await navigator.clipboard.writeText(text);
        showToast(confirmation);
      } catch {
        showToast(BLOCKED_MESSAGE);
      }
    },
    [showToast],
  );
}
