import { describe, expect, it } from 'vitest';
import type { LogRecord } from '@/lib/logging/LogRecord';
import { Logger } from './Logger';
import { RequestContext } from './RequestContext';

const capture = (minimumLevel: 'debug' | 'info' | 'warn' = 'debug') => {
  const records: LogRecord[] = [];
  const logger = new Logger({ minimumLevel, transports: [{ write: (record: LogRecord) => records.push(record) }] });
  return { logger, records };
};

describe('Logger', () => {
  it('writes structured records with scope, request id and user', () => {
    const { logger, records } = capture();
    RequestContext.run({ requestId: 'req-1', route: '/api/x', method: 'GET' }, () => {
      RequestContext.setUserId('user-1');
      logger.child('api').child('copilot').info('Answered', { clientId: 'c1' });
    });
    expect(records[0]).toMatchObject({
      level: 'info',
      message: 'Answered',
      scope: 'api.copilot',
      requestId: 'req-1',
      userId: 'user-1',
      route: '/api/x',
      context: { clientId: 'c1' },
    });
  });

  it('skips levels below the minimum', () => {
    const { logger, records } = capture('warn');
    logger.info('quiet');
    logger.warn('loud');
    expect(records.map((record) => record.message)).toEqual(['loud']);
  });

  it('redacts secrets in the message, context and error', () => {
    const { logger, records } = capture();
    logger.error('Call failed with Bearer abcdefghijklmnop', new Error('postgres://u:p@db/x'), { apiKey: 'k', url: 'https://x.test/?token=abc' });
    expect(records[0].message).toBe('Call failed with Bearer [REDACTED]');
    expect(records[0].context).toEqual({ apiKey: '[REDACTED]', url: 'https://x.test/?token=[REDACTED]' });
    expect(records[0].error?.message).toBe('postgres://[REDACTED]@db/x');
  });

  it('never lets a failing transport break the caller', () => {
    const records: LogRecord[] = [];
    const logger = new Logger({
      minimumLevel: 'debug',
      transports: [
        {
          write: () => {
            throw new Error('disk full');
          },
        },
        { write: (record: LogRecord) => records.push(record) },
      ],
    });
    expect(() => logger.info('still works')).not.toThrow();
    expect(records).toHaveLength(1);
  });
});
