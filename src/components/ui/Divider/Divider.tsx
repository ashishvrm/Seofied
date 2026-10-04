import styles from './Divider.module.scss';

/** A horizontal rule, optionally with a centred word ("or"). */
export function Divider({ label }: { label?: string }) {
  if (!label) return <hr className={styles.rule} />;
  return (
    <div className={styles.labelled} role="separator">
      <span className={styles.line} />
      <span>{label}</span>
      <span className={styles.line} />
    </div>
  );
}
