type ClassValue = string | false | null | undefined;

/** Joins the truthy class names: classNames(styles.button, isActive && styles.active). */
export function classNames(...values: ClassValue[]): string {
  return values.filter(Boolean).join(' ');
}
