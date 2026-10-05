import type { FormEvent, ReactNode } from 'react';
import styles from './DialogForm.module.scss';

type DialogFormProps = {
  title: ReactNode;
  /** Shown under the title. */
  description?: ReactNode;
  onSubmit: () => void;
  /** The buttons at the bottom (Cancel, the submit button). */
  actions: ReactNode;
  children: ReactNode;
};

/** The standard layout for a form inside a Modal: serif-accented title, fields, actions. */
export function DialogForm({ title, description, onSubmit, actions, children }: DialogFormProps) {
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit();
  };
  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <div className={styles.heading}>
        <h2 className={styles.title}>{title}</h2>
        {description ? <p className={styles.description}>{description}</p> : null}
      </div>
      {children}
      <div className={styles.actions}>{actions}</div>
    </form>
  );
}

/** Two fields side by side inside a DialogForm. */
export function DialogFormColumns({ children }: { children: ReactNode }) {
  return <div className={styles.columns}>{children}</div>;
}
