import Link from 'next/link';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { classNames } from '@/lib/ui/classNames';
import styles from './Button.module.scss';

export type ButtonVariant = 'primary' | 'secondary' | 'subtle' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

type ButtonOwnProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  /** Icon or arrow shown after the label. */
  trailing?: ReactNode;
  isBusy?: boolean;
  children: ReactNode;
};

type ButtonProps = ButtonOwnProps & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>;

type ButtonLinkProps = ButtonOwnProps & { href: string; className?: string; onClick?: () => void; 'aria-label'?: string };

function buttonClassName({ variant = 'secondary', size = 'md', fullWidth }: ButtonOwnProps, className?: string): string {
  return classNames(styles.button, styles[variant], styles[size], fullWidth && styles.fullWidth, className);
}

/** The app's pill button. `primary` for the main action on a surface, `secondary` otherwise. */
export function Button({ variant, size, fullWidth, trailing, isBusy, children, className, type = 'button', disabled, ...buttonProps }: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClassName({ variant, size, fullWidth, children }, className)}
      disabled={disabled || isBusy}
      aria-busy={isBusy || undefined}
      {...buttonProps}
    >
      <span>{children}</span>
      {trailing ? <span className={styles.trailing}>{trailing}</span> : null}
    </button>
  );
}

/** A link that looks like a Button (for navigation actions). */
export function ButtonLink({ href, variant, size, fullWidth, trailing, children, className, onClick, 'aria-label': ariaLabel }: ButtonLinkProps) {
  return (
    <Link href={href} className={buttonClassName({ variant, size, fullWidth, children }, className)} onClick={onClick} aria-label={ariaLabel}>
      <span>{children}</span>
      {trailing ? <span className={styles.trailing}>{trailing}</span> : null}
    </Link>
  );
}
