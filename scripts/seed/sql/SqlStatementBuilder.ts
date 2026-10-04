/** A fragment of SQL inserted verbatim (dates relative to now, function calls…). */
export class SqlExpression {
  constructor(readonly sql: string) {}
}

/** A value stored as jsonb. */
export class SqlJson {
  constructor(readonly value: unknown) {}
}

export type SqlValue = string | number | boolean | null | undefined | SqlExpression | SqlJson | readonly string[] | readonly number[];

export type SqlRow = Record<string, SqlValue>;

/** Builds safe, readable INSERT statements for the seed file. */
export class SqlStatementBuilder {
  insert(table: string, rows: readonly SqlRow[], options: { onConflict?: string } = {}): string {
    if (!rows.length) return '';
    const columns = Object.keys(rows[0]);
    const values = rows.map((row) => '  (' + columns.map((column) => this.literal(row[column])).join(', ') + ')');
    const conflict = options.onConflict ? `\non conflict ${options.onConflict}` : '';
    return `insert into public.${table} (${columns.join(', ')}) values\n${values.join(',\n')}${conflict};\n`;
  }

  literal(value: SqlValue): string {
    if (value === null || value === undefined) return 'null';
    if (value instanceof SqlExpression) return value.sql;
    if (value instanceof SqlJson) return this.dollarQuoted(JSON.stringify(value.value)) + '::jsonb';
    if (typeof value === 'number') return Number.isFinite(value) ? String(value) : 'null';
    if (typeof value === 'boolean') return value ? 'true' : 'false';
    if (Array.isArray(value)) return this.arrayLiteral(value);
    return this.quote(String(value));
  }

  quote(text: string): string {
    return "'" + text.replace(/'/g, "''") + "'";
  }

  private arrayLiteral(items: readonly (string | number)[]): string {
    if (!items.length) return "'{}'";
    const isNumeric = items.every((item) => typeof item === 'number');
    return 'array[' + items.map((item) => (typeof item === 'number' ? String(item) : this.quote(item))).join(', ') + ']' + (isNumeric ? '::int[]' : '::text[]');
  }

  private dollarQuoted(text: string): string {
    let tag = '$json$';
    while (text.includes(tag)) tag = tag.replace(/\$$/, 'x$');
    return tag + text + tag;
  }
}
