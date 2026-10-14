import { describe, expect, it } from 'vitest';
import { ReportEmail } from './ReportEmail';

const email = (overrides: Partial<ConstructorParameters<typeof ReportEmail>[0]> = {}) =>
  new ReportEmail({
    reportTitle: 'October report',
    clientName: 'Halcyon Health',
    agencyName: 'Northwind',
    whiteLabel: false,
    reportUrl: 'https://app.seofied.test/r/abc123',
    hasPdf: true,
    linkValidDays: 30,
    ...overrides,
  });

describe('ReportEmail', () => {
  it('names the report and client in the subject and links to the live report', () => {
    expect(email().subject).toBe('October report — Halcyon Health');
    expect(email().html).toContain('href="https://app.seofied.test/r/abc123"');
    expect(email().text).toContain('Open the report: https://app.seofied.test/r/abc123');
  });

  it('mentions the attachment only when there is one', () => {
    expect(email().text).toContain('A PDF copy is attached.');
    expect(email({ hasPdf: false }).text).not.toContain('attached');
  });

  it('brands as the agency, or as the client when white-labelled with no agency name anywhere', () => {
    expect(email().brand).toBe('Northwind');
    expect(email().html).toContain('Sent by Northwind.');
    const whiteLabel = email({ whiteLabel: true });
    expect(whiteLabel.brand).toBe('Halcyon Health');
    expect(whiteLabel.html).not.toContain('Northwind');
    expect(whiteLabel.text).not.toContain('Northwind');
  });

  it('escapes everything people typed', () => {
    const html = email({ reportTitle: '<script>alert(1)</script>', clientName: 'A & "B"' }).html;
    expect(html).not.toContain('<script>');
    expect(html).toContain('&#60;script&#62;');
    expect(html).toContain('A &#38; &#34;B&#34;');
  });
});
