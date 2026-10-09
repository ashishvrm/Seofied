import styles from './Icon.module.scss';

/** A gear, for buttons that open settings. Decorative: the button carries the label. */
export function SettingsIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm7.4-2.1.06-1.4-.06-1.4 2.03-1.58-1.92-3.33-2.39.96a7.6 7.6 0 0 0-2.43-1.4L14.3 2.7h-3.84l-.37 2.54c-.88.32-1.7.8-2.43 1.4l-2.39-.96-1.92 3.33L5.38 10.6l-.06 1.4.06 1.4-2.03 1.58 1.92 3.33 2.39-.96c.73.6 1.55 1.08 2.43 1.4l.37 2.55h3.84l.37-2.55c.88-.32 1.7-.8 2.43-1.4l2.39.96 1.92-3.33-2.03-1.58Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
