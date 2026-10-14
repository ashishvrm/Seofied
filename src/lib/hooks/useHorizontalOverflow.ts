'use client';

import { useCallback, useEffect, useState } from 'react';

/**
 * Whether an element's content is wider than the element (so it scrolls sideways). Updates when
 * either resizes. Scrolling regions need to be keyboard-reachable only while they actually scroll.
 */
export function useHorizontalOverflow<TElement extends HTMLElement>(): [ref: (element: TElement | null) => void, overflows: boolean] {
  const [element, setElement] = useState<TElement | null>(null);
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    if (!element) return;
    const measure = () => setOverflows(element.scrollWidth - element.clientWidth > 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    return () => observer.disconnect();
  }, [element]);

  return [useCallback((next: TElement | null) => setElement(next), []), overflows];
}
