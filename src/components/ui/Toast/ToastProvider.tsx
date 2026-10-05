'use client';

import Link from 'next/link';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import styles from './Toast.module.scss';

const VISIBLE_DURATION_MS = 2800;
/** Toasts with a link stay longer so there's time to click it. */
const ACTION_VISIBLE_DURATION_MS = 6000;

export type ToastAction = { label: string; href: string };

type Toast = { message: string; action?: ToastAction };

type ToastContextValue = { showToast: (message: string, action?: ToastAction) => void };

const ToastContext = createContext<ToastContextValue | null>(null);

/** Short confirmation messages ("Saved", "Done — nice work.") shown at the bottom of the screen, optionally with a link. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const showToast = useCallback((message: string, action?: ToastAction) => {
    setToast({ message, action });
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setToast(null), action ? ACTION_VISIBLE_DURATION_MS : VISIBLE_DURATION_MS);
  }, []);

  useEffect(() => () => clearTimeout(hideTimer.current), []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className={styles.region} role="status" aria-live="polite">
        {toast ? (
          <div className={styles.toast}>
            <span>{toast.message}</span>
            {toast.action ? (
              <Link href={toast.action.href} className={styles.action} onClick={() => setToast(null)}>
                {toast.action.label}
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside <ToastProvider>.');
  return context;
}
