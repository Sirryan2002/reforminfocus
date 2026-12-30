import { NextApiRequest, NextApiResponse } from 'next';
import validator from 'validator';
import { getAdminClient } from '@/lib/supabase';
import { contactRateLimiter } from '@/lib/rateLimit';
import type { ApiResponse, ContactFormData, ContactSubmissionInsert } from '@/types';

// Caps stop the form being used to fill the database with huge submissions.
const MAX_LENGTH = { name: 200, email: 254, subject: 200, message: 5000 };

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse<null>>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Rate limiting: 5 requests per minute per IP
  try {
    await contactRateLimiter.check(req, res, 5);
  } catch {
    return; // Rate limiter already sent response
  }

  const body = (req.body ?? {}) as Partial<Record<keyof ContactFormData, unknown>>;
  const field = (value: unknown) => (typeof value === 'string' ? value.trim() : '');
  const name = field(body.name);
  const email = field(body.email);
  const subject = field(body.subject);
  const message = field(body.message);

  // Validation
  if (!name || !email || !subject || !message) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  if (name.length > MAX_LENGTH.name || subject.length > MAX_LENGTH.subject || message.length > MAX_LENGTH.message) {
    return res.status(400).json({ error: 'One of the fields is too long' });
  }

  if (email.length > MAX_LENGTH.email || !validator.isEmail(email)) {
    return res.status(400).json({ error: 'Valid email address is required' });
  }

  if (message.length < 10) {
    return res.status(400).json({ error: 'Message must be at least 10 characters' });
  }

  try {
    const submission: ContactSubmissionInsert = {
      name,
      email,
      subject,
      message,
      is_read: false,
    };

    // Contact messages are private, so this runs with the server-only service key.
    const { error } = await getAdminClient().from('contact_submissions').insert(submission as never);

    if (error) throw error;

    res.status(201).json({
      message: 'Contact form submitted successfully',
    });
  } catch (error) {
    console.error('Error submitting contact form:', error);
    res.status(500).json({
      error: 'Failed to submit contact form',
    });
  }
}
