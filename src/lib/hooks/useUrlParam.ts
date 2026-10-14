'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

/**
 * One query parameter kept in the URL (?location=…), so a choice can be linked to and survives a
 * reload. Other parameters are kept; null removes it.
 */
export function useUrlParam(name: string): [string | null, (value: string | null) => void] {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const set = (value: string | null) => {
    const next = new URLSearchParams(searchParams.toString());
    if (value === null) next.delete(name);
    else next.set(name, value);
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };
  return [searchParams.get(name), set];
}
