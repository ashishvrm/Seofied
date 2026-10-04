import { SqlExpression } from './SqlStatementBuilder';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY_IN_MS = 24 * 60 * 60 * 1000;

/**
 * The prototype's sample data is written as if "today" were Saturday 3 October 2026. This clock
 * converts its labels into SQL expressions relative to the moment the seed runs, so a freshly
 * seeded database always looks current ("Today", "2h ago" and "Oct 4" stay true).
 */
export class SampleClock {
  private static readonly prototypeToday = Date.UTC(2026, 9, 3);
  /** The sample agency works in New York; labelled times are New York wall-clock times. */
  private static readonly timeZone = 'America/New_York';

  /** "Today", "Oct 4", "Sep 1, 2026" → current_date ± offset. */
  date(label: string): SqlExpression {
    return new SqlExpression(this.dateSql(this.dayOffset(label)));
  }

  /** "Sep 22 · 06:10", "Sep 22", "Oct 6 · 9:00am" → a timestamp at that local time. */
  timestamp(label: string): SqlExpression {
    const [dayPart, timePart] = label.split('·').map((part) => part.trim());
    const offset = this.dayOffset(dayPart);
    const time = timePart ? this.parseTime(timePart) : '09:00';
    return new SqlExpression(`((${this.dateSql(offset)} + time '${time}') at time zone '${SampleClock.timeZone}')`);
  }

  /** "2h ago", "12 min ago", "Yesterday", "3 days ago", "1 week ago", "Active now". */
  ago(label: string): SqlExpression {
    const text = label.toLowerCase().trim();
    if (text === 'active now' || text === 'just now') return new SqlExpression('now()');
    if (text === 'yesterday') return new SqlExpression("now() - interval '1 day'");
    const match = /^(\d+)\s*(min|h|hour|hours|day|days|week|weeks)/.exec(text);
    if (!match) return this.timestamp(label);
    const unit = { min: 'minutes', h: 'hours', hour: 'hours', hours: 'hours', day: 'days', days: 'days', week: 'weeks', weeks: 'weeks' }[match[2]];
    return new SqlExpression(`now() - interval '${match[1]} ${unit}'`);
  }

  /** Days between the prototype's "today" and the labelled date. */
  dayOffset(label: string): number {
    const text = label.trim();
    if (/^today$/i.test(text)) return 0;
    if (/^yesterday$/i.test(text)) return -1;
    const match = /^([A-Z][a-z]{2})\s+(\d{1,2})(?:,\s*(\d{4}))?$/.exec(text);
    if (!match) throw new Error(`SampleClock: unrecognised date label "${label}"`);
    const month = MONTHS.indexOf(match[1]);
    // Every year-less label in the prototype falls in 2026 (past dates and upcoming due dates alike).
    const year = match[3] ? Number(match[3]) : 2026;
    return Math.round((Date.UTC(year, month, Number(match[2])) - SampleClock.prototypeToday) / DAY_IN_MS);
  }

  private dateSql(offset: number): string {
    if (offset === 0) return 'current_date';
    return offset > 0 ? `current_date + ${offset}` : `current_date - ${-offset}`;
  }

  private parseTime(label: string): string {
    const match = /^(\d{1,2}):(\d{2})\s*(am|pm)?$/i.exec(label);
    if (!match) throw new Error(`SampleClock: unrecognised time "${label}"`);
    let hours = Number(match[1]);
    const meridiem = match[3]?.toLowerCase();
    if (meridiem === 'pm' && hours < 12) hours += 12;
    if (meridiem === 'am' && hours === 12) hours = 0;
    return `${String(hours).padStart(2, '0')}:${match[2]}`;
  }
}
