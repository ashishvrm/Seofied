import type { HTMLAttributes, ReactNode } from 'react';
import { classNames } from '@/lib/ui/classNames';
import { cssVariables } from '@/lib/ui/cssVariables';
import styles from './Card.module.scss';

export type CardPadding = 'default' | 'hero' | 'roomy' | 'compact' | 'list' | 'none';

type CardProps = {
  padding?: CardPadding;
  /** Flex growth inside a CardRow (the design uses 1–2.2). */
  grow?: number;
  /** Width the card prefers before wrapping inside a CardRow, in px. */
  basis?: number;
  /** Lays children out as a vertical stack with the standard card gap. */
  stacked?: boolean;
  tone?: 'surface' | 'inset' | 'tint';
  as?: 'div' | 'section' | 'article' | 'aside';
  children: ReactNode;
} & Omit<HTMLAttributes<HTMLElement>, 'children'>;

/** The design's white surface with rounded corners and soft shadow. */
export function Card({
  padding = 'default',
  grow,
  basis,
  stacked = true,
  tone = 'surface',
  as: Element = 'div',
  className,
  style,
  children,
  ...rest
}: CardProps) {
  const sizing =
    grow !== undefined || basis !== undefined ? cssVariables({ '--card-grow': grow, '--card-basis': basis ? `${basis}px` : undefined }) : undefined;
  return (
    <Element
      className={classNames(styles.card, styles[tone], styles[`padding-${padding}`], stacked && styles.stacked, sizing && styles.sized, className)}
      style={{ ...sizing, ...style }}
      {...rest}
    >
      {children}
    </Element>
  );
}

/** Equal-width cards in a grid; a lone last card keeps its width instead of stretching. */
export function CardGrid({ children, minimumWidth = 300, className }: { children: ReactNode; minimumWidth?: number; className?: string }) {
  return (
    <div className={classNames(styles.grid, className)} style={cssVariables({ '--grid-minimum': `${minimumWidth}px` })}>
      {children}
    </div>
  );
}

/** A horizontal row of cards that wraps on narrow screens. */
export function CardRow({ children, align = 'stretch', className }: { children: ReactNode; align?: 'stretch' | 'start'; className?: string }) {
  return <div className={classNames(styles.row, align === 'start' && styles.alignStart, className)}>{children}</div>;
}
