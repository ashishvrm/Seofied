import type { ElementType, HTMLAttributes, ReactNode } from 'react';
import { classNames } from '@/lib/ui/classNames';
import styles from './Layout.module.scss';

export type Gap = '3xs' | '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl';

type LayoutProps = {
  gap?: Gap;
  as?: ElementType;
  className?: string;
  children: ReactNode;
} & Omit<HTMLAttributes<HTMLElement>, 'children'>;

/** Children in a vertical column with consistent spacing. */
export function Stack({ gap = 'xl', as: Element = 'div', className, children, ...rest }: LayoutProps) {
  return (
    <Element className={classNames(styles.stack, styles[`gap-${gap}`], className)} {...rest}>
      {children}
    </Element>
  );
}

/** Children in a wrapping row, vertically centred. */
export function Cluster({
  gap = 'sm',
  align = 'center',
  as: Element = 'div',
  className,
  children,
  ...rest
}: LayoutProps & { align?: 'center' | 'start' | 'baseline' }) {
  return (
    <Element className={classNames(styles.cluster, styles[`gap-${gap}`], styles[`align-${align}`], className)} {...rest}>
      {children}
    </Element>
  );
}

/** Two groups pushed to opposite ends of a row (e.g. a title and its actions). */
export function Split({
  gap = 'lg',
  align = 'center',
  as: Element = 'div',
  className,
  children,
  ...rest
}: LayoutProps & { align?: 'center' | 'start' | 'baseline' }) {
  return (
    <Element className={classNames(styles.split, styles[`gap-${gap}`], styles[`align-${align}`], className)} {...rest}>
      {children}
    </Element>
  );
}

/** A screen's content column: max width and the standard gap between sections. */
export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={classNames(styles.page, className)}>{children}</div>;
}
