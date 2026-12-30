import type { NextApiRequest } from 'next';
import { serializeJsonLd } from '@/lib/jsonLd';
import { buildSearchFilter } from '@/lib/searchFilter';
import { clientIp } from '@/lib/rateLimit';

describe('serializeJsonLd', () => {
  it('cannot close the script tag it is written into', () => {
    const out = serializeJsonLd({ headline: '</script><script>alert(1)</script>' });
    expect(out).not.toContain('<');
    expect(out).not.toContain('>');
  });

  it('parses back to the same data', () => {
    const data = { headline: 'Tom & Jerry <3', line: 'a\u2028b' };
    expect(JSON.parse(serializeJsonLd(data))).toEqual(data);
  });
});

describe('buildSearchFilter', () => {
  it('quotes the term for every column', () => {
    expect(buildSearchFilter('reading', ['title', 'excerpt'])).toBe(
      'title.ilike."%reading%",excerpt.ilike."%reading%"'
    );
  });

  it('keeps commas and parentheses inside the quoted value', () => {
    const filter = buildSearchFilter('x,published.eq.false', ['title']);
    expect(filter).toBe('title.ilike."%x,published.eq.false%"');
  });

  it('escapes quotes, backslashes and ILIKE wildcards', () => {
    expect(buildSearchFilter('50%_"a\\', ['title'])).toBe('title.ilike."%50\\\\%\\\\_\\"a\\\\\\\\%"');
  });
});

describe('clientIp', () => {
  const req = (headers: Record<string, string>) =>
    ({ headers, socket: { remoteAddress: '10.0.0.1' } }) as unknown as NextApiRequest;

  it('prefers x-real-ip', () => {
    expect(clientIp(req({ 'x-real-ip': '1.2.3.4', 'x-forwarded-for': '9.9.9.9' }))).toBe('1.2.3.4');
  });

  it('uses only the first x-forwarded-for entry', () => {
    expect(clientIp(req({ 'x-forwarded-for': '1.2.3.4, 5.6.7.8' }))).toBe('1.2.3.4');
  });

  it('falls back to the socket address', () => {
    expect(clientIp(req({}))).toBe('10.0.0.1');
  });
});
