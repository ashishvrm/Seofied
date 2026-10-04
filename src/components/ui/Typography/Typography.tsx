import type { ElementType, HTMLAttributes, ReactNode } from 'react';
import { classNames } from '@/lib/ui/classNames';
import styles from './Typography.module.scss';

export type TextVariant = 'meta' | 'caption' | 'label' | 'body' | 'lead' | 'eyebrow' | 'mono';
export type TextTone = 'default' | 'muted' | 'ink' | 'inkSoft' | 'danger' | 'success';

type TextProps = {
  variant?: TextVariant;
  tone?: TextTone;
  as?: ElementType;
  className?: string;
  children: ReactNode;
} & Omit<HTMLAttributes<HTMLElement>, 'children'>;

/** Body copy in one of the design's named text styles. */
export function Text({ variant = 'body', tone, as: Element = 'span', className, children, ...rest }: TextProps) {
  return (
    <Element className={classNames(styles[variant], tone && styles[`tone-${tone}`], className)} {...rest}>
      {children}
    </Element>
  );
}

type HeadingProps = { as?: ElementType; className?: string; children: ReactNode; id?: string };

/** The 17px medium title at the top of a card or panel. */
export function CardTitle({ as: Element = 'h2', className, children, id }: HeadingProps) {
  return (
    <Element id={id} className={classNames(styles.cardTitle, className)}>
      {children}
    </Element>
  );
}

export type DisplaySize = 'sm' | 'md' | 'lg' | 'xl';

/** Large light headline used in hero cards (44px by default). */
export function Display({ size = 'md', as: Element = 'h1', className, children, id }: HeadingProps & { size?: DisplaySize }) {
  return (
    <Element id={id} className={classNames(styles.display, styles[`display-${size}`], className)}>
      {children}
    </Element>
  );
}

export type MetricSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/** A light numeric value (KPI number, score). */
export function Metric({ size = 'md', as: Element = 'span', className, children }: HeadingProps & { size?: MetricSize }) {
  return <Element className={classNames(styles.metric, styles[`metric-${size}`], className)}>{children}</Element>;
}

/** The design's italic serif emphasis inside headlines ("up 3.1 points"). */
export function Accent({ children, className }: { children: ReactNode; className?: string }) {
  return <em className={classNames(styles.accent, className)}>{children}</em>;
}
