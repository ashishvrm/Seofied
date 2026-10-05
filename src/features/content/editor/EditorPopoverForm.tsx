'use client';

import type { FormEvent, ReactNode } from 'react';
import { Button, Popover } from '@/components/ui';
import styles from './EditorPopoverForm.module.scss';

type EditorPopoverFormProps = {
  isOpen: boolean;
  onClose: () => void;
  label: string;
  submitLabel: string;
  onSubmit: () => void;
  /** An extra action beside submit (e.g. "Remove link"). */
  secondaryAction?: ReactNode;
  children: ReactNode;
};

/** A small form anchored to a toolbar button (add a link, add a reviewer). */
export function EditorPopoverForm({ isOpen, onClose, label, submitLabel, onSubmit, secondaryAction, children }: EditorPopoverFormProps) {
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit();
  };
  return (
    <Popover isOpen={isOpen} onClose={onClose} label={label} width="sm">
      <form className={styles.form} onSubmit={submit}>
        {children}
        <div className={styles.actions}>
          {secondaryAction}
          <Button type="submit" size="sm" variant="primary">
            {submitLabel}
          </Button>
        </div>
      </form>
    </Popover>
  );
}
