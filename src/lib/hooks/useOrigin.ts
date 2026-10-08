'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/** This site's origin ("https://app.seofied.com"); empty during server rendering so hydration matches. */
export function useOrigin(): string {
  return useSyncExternalStore(
    subscribe,
    () => window.location.origin,
    () => '',
  );
}
