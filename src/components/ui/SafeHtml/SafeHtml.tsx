'use client';

import { createElement, Fragment, useMemo, type ReactNode } from 'react';
import styles from './SafeHtml.module.scss';

const ALLOWED_TAGS = new Set(['h1', 'h2', 'h3', 'h4', 'p', 'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'a', 'blockquote', 'br']);
const SAFE_LINK = /^(https?:|mailto:|\/|#)/i;

/**
 * Renders HTML from AI or other untrusted sources as React elements, keeping only text and a short
 * allowlist of formatting tags. Nothing is injected as raw HTML, so scripts and attributes never run.
 */
export function SafeHtml({ html, className }: { html: string; className?: string }) {
  const content = useMemo(() => {
    if (typeof DOMParser === 'undefined') return null;
    const document = new DOMParser().parseFromString(html, 'text/html');
    return Array.from(document.body.childNodes).map((node, index) => toReact(node, `${index}`));
  }, [html]);
  return <div className={className ?? styles.prose}>{content}</div>;
}

function toReact(node: ChildNode, key: string): ReactNode {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent;
  if (node.nodeType !== Node.ELEMENT_NODE) return null;
  const element = node as Element;
  const tag = element.tagName.toLowerCase();
  const children = Array.from(element.childNodes).map((child, index) => toReact(child, `${key}.${index}`));
  if (!ALLOWED_TAGS.has(tag)) return createElement(Fragment, { key }, ...children);
  if (tag === 'br') return createElement('br', { key });
  if (tag === 'a') {
    const href = element.getAttribute('href') ?? '';
    return SAFE_LINK.test(href.trim())
      ? createElement('a', { key, href, target: '_blank', rel: 'noopener noreferrer nofollow' }, ...children)
      : createElement(Fragment, { key }, ...children);
  }
  return createElement(tag, { key }, ...children);
}
