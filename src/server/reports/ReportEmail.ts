import 'server-only';
import { escapeHtml } from '@/lib/html/escapeHtml';

export type ReportEmailInput = {
  reportTitle: string;
  clientName: string;
  /** Shown as the sender brand unless the report is white-labelled. */
  agencyName: string;
  whiteLabel: boolean;
  reportUrl: string;
  hasPdf: boolean;
  linkValidDays: number;
};

/**
 * The scheduled-report email: one clear action (open the live report), the PDF attached when the
 * schedule asks for it, and the agency's name unless the report is white-labelled. Everything
 * user-provided is escaped; styles are inline because email clients drop stylesheets.
 */
export class ReportEmail {
  constructor(private readonly input: ReportEmailInput) {}

  get brand(): string {
    return this.input.whiteLabel ? this.input.clientName : this.input.agencyName;
  }

  get subject(): string {
    return `${this.input.reportTitle} — ${this.input.clientName}`;
  }

  get text(): string {
    const { reportTitle, clientName, reportUrl, hasPdf, linkValidDays } = this.input;
    return [
      `${reportTitle} for ${clientName} is ready.`,
      '',
      `Open the report: ${reportUrl}`,
      hasPdf ? 'A PDF copy is attached.' : '',
      `The link works for ${linkValidDays} days.`,
      '',
      this.input.whiteLabel ? '' : `Sent by ${this.input.agencyName}.`,
    ]
      .filter((line, index, lines) => line !== '' || lines[index - 1] !== '')
      .join('\n')
      .trim();
  }

  get html(): string {
    const { reportTitle, clientName, reportUrl, hasPdf, linkValidDays, whiteLabel, agencyName } = this.input;
    const text = (value: string) => escapeHtml(value);
    return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${text(this.subject)}</title></head>
<body style="margin:0;padding:0;background:#edf1f4;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#1e2742">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#edf1f4;padding:32px 16px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;padding:32px">
        <tr><td style="font-size:14px;font-weight:600;color:#273869;padding-bottom:24px">${text(this.brand)}</td></tr>
        <tr><td style="font-size:26px;line-height:1.25;color:#273869;padding-bottom:12px">${text(reportTitle)}</td></tr>
        <tr><td style="font-size:15px;line-height:1.6;color:#5d6986;padding-bottom:24px">The latest report for ${text(clientName)} is ready.${hasPdf ? ' A PDF copy is attached.' : ''}</td></tr>
        <tr><td style="padding-bottom:24px">
          <a href="${text(reportUrl)}" style="display:inline-block;background:#273869;color:#ffffff;text-decoration:none;font-size:15px;font-weight:600;padding:12px 22px;border-radius:999px">Open the report</a>
        </td></tr>
        <tr><td style="font-size:13px;line-height:1.6;color:#5d6986">The link works for ${linkValidDays} days.${whiteLabel ? '' : ` Sent by ${text(agencyName)}.`}</td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
  }
}
