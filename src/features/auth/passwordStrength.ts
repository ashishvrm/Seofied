export type PasswordStrength = { score: 0 | 1 | 2 | 3 | 4; label: string; isAcceptable: boolean };

const LABELS = ['Too short', 'Weak', 'Okay', 'Good', 'Strong'] as const;
export const MINIMUM_PASSWORD_LENGTH = 8;

/** A simple strength estimate: length, mixed case, and digits or symbols each add a point. */
export function measurePasswordStrength(password: string): PasswordStrength {
  const score = [
    password.length >= MINIMUM_PASSWORD_LENGTH,
    password.length >= 12,
    /[A-Z]/.test(password) && /[a-z]/.test(password),
    /[0-9\W]/.test(password),
  ].filter(Boolean).length as PasswordStrength['score'];
  return { score, label: LABELS[score], isAcceptable: password.length >= MINIMUM_PASSWORD_LENGTH };
}

export function isValidEmail(email: string): boolean {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim());
}
