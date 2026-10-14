import { describe, expect, it } from 'vitest';
import { BlockedUrlError, isPrivateAddress, SafeHttpClient } from './SafeHttpClient';

describe('isPrivateAddress', () => {
  it.each([
    '127.0.0.1',
    '10.1.2.3',
    '172.16.0.1',
    '172.31.255.255',
    '192.168.1.1',
    '169.254.169.254',
    '100.64.0.1',
    '0.0.0.0',
    '224.0.0.1',
    '255.255.255.255',
    '::',
    '::1',
    '::ffff:127.0.0.1',
    '::ffff:7f00:1',
    '::ffff:a9fe:a9fe',
    '0:0:0:0:0:ffff:7f00:1',
    '::127.0.0.1',
    '::7f00:1',
    '64:ff9b::7f00:1',
    '64:ff9b::10.0.0.1',
    '64:ff9b:1::1',
    '2002:7f00:1::',
    '2002:c0a8:101::1',
    '2001::1',
    '2001:db8::1',
    'fc00::1',
    'fd12:3456::1',
    'fe80::1',
    'fe80::1%en0',
    'fec0::1',
    'ff02::1',
    '100::1',
    'not-an-address',
  ])('blocks %s', (address) => {
    expect(isPrivateAddress(address)).toBe(true);
  });

  it.each(['8.8.8.8', '1.1.1.1', '172.32.0.1', '2606:4700:4700::1111', '2a00:1450:4001::200e', '::ffff:8.8.8.8', '64:ff9b::8.8.8.8', '2002:808:808::1'])(
    'allows public %s',
    (address) => {
      expect(isPrivateAddress(address)).toBe(false);
    },
  );
});

describe('SafeHttpClient.assertFetchable', () => {
  it.each([
    ['http://[::ffff:127.0.0.1]/', 'hex-normalized IPv4-mapped loopback'],
    ['http://[::1]/', 'IPv6 loopback'],
    ['http://127.0.0.1/', 'IPv4 loopback'],
    ['http://2130706433/', 'decimal loopback'],
    ['http://0x7f.1/', 'hex loopback'],
    ['http://169.254.169.254/latest/meta-data/', 'cloud metadata'],
    ['http://localhost/', 'localhost'],
    ['http://LOCALHOST./', 'localhost with a trailing dot'],
    ['http://db.internal/', 'internal name'],
    ['http://printer.local/', 'mDNS name'],
    ['http://example.com:22/', 'non-web port'],
    ['ftp://example.com/', 'other scheme'],
    ['file:///etc/passwd', 'file scheme'],
    ['http://user:pass@example.com/', 'credentials'],
    ['not a url', 'garbage'],
  ])('refuses %s (%s)', (url) => {
    expect(() => SafeHttpClient.assertFetchable(url)).toThrow(BlockedUrlError);
  });

  it.each(['https://example.com/', 'http://example.com:8080/a?b=c', 'https://8.8.8.8/', 'https://[2606:4700:4700::1111]/'])('allows %s', (url) => {
    expect(SafeHttpClient.assertFetchable(url)).toBeInstanceOf(URL);
  });
});
