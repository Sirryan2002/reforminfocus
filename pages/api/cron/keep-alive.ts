import type { NextApiRequest, NextApiResponse } from 'next';
import { supabase } from '@/lib/supabase';

/**
 * Daily ping so the free Supabase project never sits idle long enough to pause.
 * Vercel Cron calls this (see vercel.json) and sends CRON_SECRET as a bearer token.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { error } = await supabase.from('tags').select('id').limit(1);
  if (error) {
    console.error('Keep-alive query failed:', error);
    return res.status(500).json({ error: 'Database query failed' });
  }

  res.status(200).json({ message: 'ok' });
}
