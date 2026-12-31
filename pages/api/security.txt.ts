import type { NextApiRequest, NextApiResponse } from 'next';
import { CONTACT_EMAIL, REPO_URL, SITE_URL } from '@/lib/site';

/**
 * /.well-known/security.txt (rewritten here in next.config.ts), per RFC 9116:
 * where to report a security problem. Generated so its required Expires date
 * always stays in the future without yearly edits.
 */
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const expires = new Date(Date.now() + 180 * 24 * 60 * 60 * 1000);
  expires.setUTCHours(0, 0, 0, 0);

  const body = [
    `Contact: mailto:${CONTACT_EMAIL}`,
    `Contact: ${REPO_URL}/security/advisories/new`,
    `Expires: ${expires.toISOString()}`,
    'Preferred-Languages: en',
    `Canonical: ${SITE_URL}/.well-known/security.txt`,
    '',
  ].join('\n');

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=86400');
  return res.status(200).send(body);
}
