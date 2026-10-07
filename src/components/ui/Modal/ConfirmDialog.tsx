'use client';

import type { ReactNode } from 'react';
import { Button } from '../Button/Button';
import { DialogForm } from './DialogForm';
import { Modal } from './Modal';

type ConfirmDialogProps = {
  isOpen: boolean;
  title: ReactNode;
  /** What happens if they confirm, in plain words. */
  description: ReactNode;
  confirmLabel: string;
  /** Destructive actions get the danger button. */
  tone?: 'default' | 'danger';
  isBusy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Asks before an action that can't be undone (disconnecting, deleting). */
export function ConfirmDialog({ isOpen, title, description, confirmLabel, tone = 'default', isBusy, onConfirm, onCancel }: ConfirmDialogProps) {
  return (
    <Modal isOpen={isOpen} onClose={onCancel} label={typeof title === 'string' ? title : confirmLabel} width="sm">
      <DialogForm
        title={title}
        description={description}
        onSubmit={onConfirm}
        actions={
          <>
            <Button onClick={onCancel}>Cancel</Button>
            <Button type="submit" variant={tone === 'danger' ? 'danger' : 'primary'} isBusy={isBusy}>
              {confirmLabel}
            </Button>
          </>
        }
      >
        {null}
      </DialogForm>
    </Modal>
  );
}
