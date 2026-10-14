import { describe, expect, it } from 'vitest';
import { AUDIT_CATEGORIES, AUDIT_CATEGORY_LABELS, AUDIT_CHECKS, AUDIT_SEVERITIES, findAuditCheck, isAuditCheckKey } from './auditChecks';

describe('audit check catalogue', () => {
  it('has unique, stable snake_case keys', () => {
    const keys = AUDIT_CHECKS.map((check) => check.key);
    expect(new Set(keys).size).toBe(keys.length);
    for (const key of keys) expect(key).toMatch(/^[a-z0-9]+(_[a-z0-9]+)*$/);
  });

  it('gives every check a valid severity, category, reason and fix steps', () => {
    for (const check of AUDIT_CHECKS) {
      expect(AUDIT_SEVERITIES).toContain(check.severity);
      expect(AUDIT_CATEGORIES).toContain(check.category);
      expect(check.title.trim()).not.toBe('');
      expect(check.why.trim().length).toBeGreaterThan(20);
      expect(check.howToFix.length).toBeGreaterThan(0);
      for (const step of check.howToFix) expect(step.trim()).not.toBe('');
    }
  });

  it('covers every severity and labels every category', () => {
    for (const severity of AUDIT_SEVERITIES) expect(AUDIT_CHECKS.some((check) => check.severity === severity)).toBe(true);
    for (const category of AUDIT_CATEGORIES) expect(AUDIT_CATEGORY_LABELS[category]).toBeTruthy();
  });

  it('runs at least 45 checks', () => {
    expect(AUDIT_CHECKS.length).toBeGreaterThanOrEqual(45);
  });

  it('finds checks by key', () => {
    expect(findAuditCheck('http_4xx')?.severity).toBe('error');
    expect(findAuditCheck('nope')).toBeUndefined();
    expect(isAuditCheckKey('http_5xx')).toBe(true);
    expect(isAuditCheckKey('nope')).toBe(false);
  });
});
