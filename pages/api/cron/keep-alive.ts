import { timingSafeEqual } from 'crypto';
import type { NextApiRequest, NextApiResponse } from 'next';
import { supabase } from '@/lib/supabase';

/**
 * Daily ping so the free Supabase project never sits idle long enough to pause.
 * Vercel Cron calls this (see vercel.json) and sends CRON_SECRET as a bearer token.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const secret = process.env.CRON_SECRET;
  if (!secret || !matches(req.headers.authorization, `Bearer ${secret}`)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { error } = await supabase.from('tags').select('id').limit(1);
  if (error) {
    console.error('Keep-alive query failed:', error);
    return res.status(500).json({ error: 'Database query failed' });
  }

  res.status(200).json({ message: 'ok' });
}

/** Constant-time comparison, so response timing doesn't reveal the secret. */
function matches(given: string | undefined, expected: string): boolean {
  if (!given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
