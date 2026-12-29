import { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/navbar';
import SEOHead from '@/components/SEOHead';
import Button from '@/components/button';

export default function SubscribePage() {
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
        const error = await res.json();
        throw new Error(error.error || 'Failed to subscribe');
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
    <>
      <SEOHead
        title="Subscribe to Article Alerts"
        description="Get an email from Reform in Focus when a new article on Michigan K-12 education reform is published. No newsletter, no other mail."
        canonical="/subscribe"
      />
      <Navbar />

      <main id="main-content" className="container" style={{ maxWidth: '700px', margin: '0 auto', padding: '3rem 1rem' }}>
        <header style={{ marginBottom: '3rem', textAlign: 'center' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', fontFamily: "'Franklin Gothic Medium', 'Arial Narrow', Arial, sans-serif" }}>
            Article Alerts
          </h1>
          <p style={{ fontSize: '1.125rem', color: 'var(--neutral-600)', lineHeight: '1.7' }}>
            Get an email when a new article is published. That&apos;s all: no newsletter, no other mail.
          </p>
        </header>

        <section
          style={{
            backgroundColor: 'var(--white)',
            border: '1px solid var(--neutral-200)',
            borderRadius: '8px',
            padding: '2.5rem',
          }}
        >
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '1.5rem' }}>
              <label
                htmlFor="email"
                style={{
                  display: 'block',
                  marginBottom: '0.5rem',
                  fontWeight: 'bold',
                  color: 'var(--neutral-800)',
                }}
              >
                Email Address
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                placeholder="your.email@example.com"
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  fontSize: '1rem',
                  border: '1px solid var(--neutral-300)',
                  borderRadius: '6px',
                  fontFamily: 'inherit',
                }}
              />
            </div>

            <Button
              type="submit"
              disabled={status === 'loading'}
              style={{
                width: '100%',
                padding: '0.875rem',
                fontSize: '1rem',
                backgroundColor: 'var(--primary-blue)',
                color: 'var(--white)',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 'bold',
              }}
            >
              {status === 'loading' ? 'Subscribing...' : 'Get Article Alerts'}
            </Button>

            {message && (
              <div
                role="status"
                style={{
                  marginTop: '1rem',
                  padding: '1rem',
                  borderRadius: '6px',
                  backgroundColor: status === 'success' ? 'var(--accent-green)' : 'var(--accent-red)',
                  color: 'var(--white)',
                }}
              >
                {message}
              </div>
            )}
          </form>

          <p style={{ fontSize: '0.875rem', color: 'var(--neutral-500)', marginTop: '1.5rem', textAlign: 'center', lineHeight: '1.6' }}>
            Your email is used only for article alerts and is never sold or shared. Ask to be removed
            at any time. See the{' '}
            <Link href="/terms" style={{ color: 'var(--neutral-600)' }}>
              Terms of Use
            </Link>
            .
          </p>
        </section>
      </main>
    </>
  );
}
