import styles from './BrandPanel.module.scss';

/** The large "Welcome to seofied" panel beside the sign-in form. */
export function BrandPanel() {
  return (
    <section className={styles.panel} aria-label="About Seofied">
      <div className={styles.topLine}>
        <span className={styles.wordmark}>Seofied</span>
        <span>Enterprise search intelligence</span>
      </div>
      <div className={styles.hero}>
        <p className={styles.welcome}>Welcome to</p>
        <p className={styles.logotype}>seofied</p>
        <p className={styles.tagline}>
          Search intelligence for the <em>projects</em> that matter — not the whole internet.
        </p>
      </div>
      <div className={styles.bottomLine}>
        <span>Premium &amp; Enterprise</span>
        <span>SOC 2 Type II · ISO 27001 · GDPR · HIPAA-ready</span>
      </div>
    </section>
  );
}
