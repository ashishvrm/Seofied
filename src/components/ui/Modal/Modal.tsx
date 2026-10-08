'use client';

import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { classNames } from '@/lib/ui/classNames';
import styles from './Modal.module.scss';

type ModalProps = {
  isOpen: boolean;
  onClose: () => void;
  label: string;
  /** `dialog` is centred; `palette` sits near the top; `sheet` slides in from the right; `drawer` from the left (mobile navigation); `fullscreen` fills the window (editors). */
  placement?: 'dialog' | 'palette' | 'sheet' | 'drawer' | 'fullscreen';
  width?: 'sm' | 'md' | 'lg' | 'xl';
  children: ReactNode;
};

/** A modal layer over a dimmed backdrop. Escape and backdrop clicks close it; page scroll is locked. */
export function Modal({ isOpen, onClose, label, placement = 'dialog', width = 'md', children }: ModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      window.removeEventListener('keydown', closeOnEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;
  return createPortal(
    <div className={styles.layer}>
      <div className={styles.backdrop} onClick={onClose} aria-hidden="true" />
      <div
        className={classNames(styles.surface, styles[placement], placement !== 'fullscreen' && placement !== 'drawer' && styles[`width-${width}`])}
        role="dialog"
        aria-modal="true"
        aria-label={label}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}
