import { describe, expect, it } from 'vitest';
import { CsvDocument } from './CsvDocument';

describe('CsvDocument.parse', () => {
  it('reads quoted fields with commas, escaped quotes and new lines', () => {
    const document = CsvDocument.parse('keyword,notes\r\n"roof, repair","said ""fast""\nnext line"\n');
    expect(document.rows).toEqual([
      ['keyword', 'notes'],
      ['roof, repair', 'said "fast"\nnext line'],
    ]);
  });

  it('skips blank lines and keeps a last line without a newline', () => {
    expect(CsvDocument.parse('a,b\n\n , \n1,2').rows).toEqual([
      ['a', 'b'],
      ['1', '2'],
    ]);
  });

  it('maps records by the lower-cased, trimmed header and fills missing cells', () => {
    expect(CsvDocument.parse(' Keyword ,Volume\nroof ,10\ngutter').records()).toEqual([
      { keyword: 'roof', volume: '10' },
      { keyword: 'gutter', volume: '' },
    ]);
  });

  it('handles an empty file', () => {
    expect(CsvDocument.parse('').records()).toEqual([]);
  });
});

describe('CsvDocument.toString', () => {
  it('escapes only the cells that need it and joins with CRLF', () => {
    const text = CsvDocument.fromRecords(
      ['Name', 'Count'],
      [
        ['plain', 3],
        ['a,b "c"', 4],
      ],
    ).toString();
    expect(text).toBe('Name,Count\r\nplain,3\r\n"a,b ""c""",4');
  });

  it('round-trips through parse', () => {
    const records = [
      ['line\nbreak', 'quote"'],
      ['x', ''],
    ] as const;
    const parsed = CsvDocument.parse(CsvDocument.fromRecords(['a', 'b'], records).toString());
    expect(parsed.records()).toEqual([
      { a: 'line\nbreak', b: 'quote"' },
      { a: 'x', b: '' },
    ]);
  });
});
