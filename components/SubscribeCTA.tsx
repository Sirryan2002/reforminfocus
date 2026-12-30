import { useId, useState } from 'react';
import Link from 'next/link';

/**
 * Article-alert sign-up: at the end of each article, and (variant "sidebar")
 * in the homepage sidebar. Posts to the same /api/subscribe route as the
 * /subscribe page.
 */
export default function SubscribeCTA({ variant = 'article' }: { variant?: 'article' | 'sidebar' }) {
  const inputId = useId();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setMessage('');

    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Failed to subscribe. Please try again.');
      }

      setStatus('success');
      setMessage("You're subscribed. You'll get an email when the next article is published.");
      setEmail('');
    } catch (err) {
      setStatus('error');
      setMessage(err instanceof Error ? err.message : 'Failed to subscribe. Please try again.');
    }
  };

  return (
    <aside
      className={variant === 'sidebar' ? 'subscribe-cta subscribe-cta--sidebar' : 'subscribe-cta'}
      aria-labelledby={`${inputId}-heading`}>
      <h2 id={`${inputId}-heading`} className="subscribe-cta__heading">Get article alerts</h2>
      <p className="subscribe-cta__text">
        Get an email when a new article is published. No newsletter, no other mail.
      </p>

      {status === 'success' ? (
        <p className="subscribe-cta__message subscribe-cta__message--success" role="status">{message}</p>
      ) : (
        <form className="subscribe-cta__form" onSubmit={handleSubmit}>
          <label htmlFor={inputId} className="subscribe-cta__label">Email address</label>
          <input
            id={inputId}
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={status === 'loading'}
            className="subscribe-cta__input"
          />
          <button type="submit" disabled={status === 'loading'} className="subscribe-cta__button">
            {status === 'loading' ? 'Subscribing…' : 'Subscribe'}
          </button>
        </form>
      )}

      {status === 'error' && (
        <p className="subscribe-cta__message subscribe-cta__message--error" role="alert">{message}</p>
      )}

      <p className="subscribe-cta__fine-print">
        Your email is used only for article alerts. See the <Link href="/terms">Terms of Use</Link>.
      </p>
    </aside>
  );
}
