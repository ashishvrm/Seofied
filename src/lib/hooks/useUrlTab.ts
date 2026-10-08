'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

/**
 * A screen's active tab kept in the URL (?tab=), so tabs can be linked to, bookmarked and
 * restored with the back button. The default tab (the first, unless the screen remembers another)
 * keeps the URL clean.
 */
export function useUrlTab<TTab extends string>(tabs: readonly { value: TTab }[], defaultTab: TTab = tabs[0].value): [TTab, (tab: TTab) => void] {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const active = tabs.find((tab) => tab.value === searchParams.get('tab'))?.value ?? defaultTab;
  const open = (tab: TTab) => router.replace(tab === defaultTab ? pathname : `${pathname}?tab=${tab}`, { scroll: false });
  return [active, open];
}
