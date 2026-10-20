'use client';

import type { CSSProperties, ReactNode } from 'react';
import { useHorizontalOverflow } from '@/lib/hooks/useHorizontalOverflow';

type ScrollRegionProps = {
  /** What scrolls, for screen readers ("Tracked keywords"). */
  label: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
};

/**
 * A block that may scroll sideways (wide tables and charts on phones). Only while it actually
 * overflows does it become a focusable, labelled region, so keyboard users can reach the scroll.
 */
export function ScrollRegion({ label, className, style, children }: ScrollRegionProps) {
  const [ref, isScrollable] = useHorizontalOverflow<HTMLDivElement>();
  return (
    <div ref={ref} className={className} style={style} {...(isScrollable ? { tabIndex: 0, role: 'region', 'aria-label': `${label} (scrolls sideways)` } : {})}>
      {children}
    </div>
  );
}
