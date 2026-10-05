/**
 * Minimal RFC 4180 CSV reading and writing (quoted fields, embedded commas, quotes and newlines),
 * used for keyword imports and table exports.
 */
export class CsvDocument {
  private constructor(readonly rows: string[][]) {}

  static parse(text: string): CsvDocument {
    const rows: string[][] = [];
    let row: string[] = [];
    let field = '';
    let isQuoted = false;
    for (let index = 0; index < text.length; index++) {
      const character = text[index];
      if (isQuoted) {
        if (character === '"' && text[index + 1] === '"') {
          field += '"';
          index++;
        } else if (character === '"') {
          isQuoted = false;
        } else {
          field += character;
        }
      } else if (character === '"') {
        isQuoted = true;
      } else if (character === ',') {
        row.push(field);
        field = '';
      } else if (character === '\n' || character === '\r') {
        if (character === '\r' && text[index + 1] === '\n') index++;
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
      } else {
        field += character;
      }
    }
    if (field || row.length) rows.push([...row, field]);
    return new CsvDocument(rows.filter((cells) => cells.some((cell) => cell.trim())));
  }

  static fromRecords(header: readonly string[], records: readonly (readonly (string | number)[])[]): CsvDocument {
    return new CsvDocument([[...header], ...records.map((record) => record.map(String))]);
  }

  /** Rows as objects keyed by the lower-cased header row. */
  records(): Record<string, string>[] {
    const [header = [], ...body] = this.rows;
    const keys = header.map((name) => name.trim().toLowerCase());
    return body.map((cells) => Object.fromEntries(keys.map((key, index) => [key, (cells[index] ?? '').trim()])));
  }

  toString(): string {
    return this.rows.map((cells) => cells.map(CsvDocument.escape).join(',')).join('\r\n');
  }

  private static escape(value: string): string {
    return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
  }
}
