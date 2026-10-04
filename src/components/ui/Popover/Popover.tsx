'use client';

import { useEffect, type ReactNode } from 'react';
import { classNames } from '@/lib/ui/classNames';
import styles from './Popover.module.scss';

type PopoverProps = {
  isOpen: boolean;
  onClose: () => void;
  /** Which edge of the trigger the panel lines up with. */
  align?: 'start' | 'end';
  width?: 'sm' | 'md';
  label: string;
  children: ReactNode;
};

/**
 * A floating panel anchored below its trigger. Place it inside a `position: relative` wrapper
 * next to the trigger button. Clicking outside or pressing Escape closes it.
 */
export function Popover({ isOpen, onClose, align = 'start', width = 'md', label, children }: PopoverProps) {
  useEffect(() => {
    if (!isOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;
  return (
    <>
      <div className={styles.backdrop} onClick={onClose} aria-hidden="true" />
      <div className={classNames(styles.panel, styles[align], styles[width])} role="dialog" aria-label={label}>
        {children}
      </div>
    </>
  );
}
