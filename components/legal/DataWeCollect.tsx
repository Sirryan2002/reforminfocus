import Link from 'next/link';
import { CONTACT_EMAIL } from '@/lib/site';

/**
 * What the site collects and how it's used. Shared by the Terms of Use and the
 * Privacy page so the two can't drift apart. Render it inside a `.prose` block,
 * under an h2.
 */
export default function DataWeCollect() {
  return (
    <>
      <p>
        This site collects two kinds of information, and nothing else. There are no ads, no
        advertising or tracking cookies, and no reader accounts.
      </p>

      <h3>1. How the website is used</h3>
      <p>
        The site uses Vercel Web Analytics and Vercel Speed Insights to count visits and check that
        pages load quickly. They record things like which pages are viewed, the site that sent you
        here, your browser, operating system and device type, your country, and how long pages take
        to load.
      </p>
      <p>
        This data is anonymous and only looked at in aggregate. It doesn&apos;t use cookies, doesn&apos;t
        follow you to other websites, and isn&apos;t used to identify you.
      </p>

      <h3>2. Your email, if you sign up for article alerts</h3>
      <p>
        If you <Link href="/subscribe">subscribe</Link>, your email address will only ever be used to
        send you an alert when a new article is published. It will never be sold, shared, or used for
        anything else.
      </p>
      <p>
        To stop the alerts and have your address deleted, email{' '}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or use the{' '}
        <Link href="/contact">contact form</Link>.
      </p>

      <h3>If you write in</h3>
      <p>
        If you send a message through the <Link href="/contact">contact form</Link>, your name, email
        and message are used only to read and reply to it.
      </p>

      <h3>Where it&apos;s kept</h3>
      <p>
        The site is hosted by <a href="https://vercel.com/legal/privacy-policy">Vercel</a>, and email
        addresses and messages are stored in a database run by{' '}
        <a href="https://supabase.com/privacy">Supabase</a>. Only the site&apos;s author can see them.
      </p>
    </>
  );
}
