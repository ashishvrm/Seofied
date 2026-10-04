import type { CSSProperties } from 'react';

type CustomPropertyName = `--${string}`;

/**
 * Passes data-driven values (widths, positions, palette colors) to a stylesheet as CSS custom
 * properties. This is the only sanctioned use of the `style` prop: the stylesheet decides how the
 * value is used, the component only supplies it.
 */
export function cssVariables(values: Record<CustomPropertyName, string | number | undefined>): CSSProperties {
  const properties: Record<string, string | number> = {};
  for (const [name, value] of Object.entries(values)) {
    if (value !== undefined) properties[name] = value;
  }
  return properties as CSSProperties;
}
