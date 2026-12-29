import Link from 'next/link';
import Navbar from '@/components/navbar';
import SEOHead from '@/components/SEOHead';
import DataWeCollect from '@/components/legal/DataWeCollect';
import { CONTACT_EMAIL } from '@/lib/site';
import styles from '@/styles/Page.module.css';

export default function PrivacyPolicy() {
  return (
    <>
      <SEOHead
        title="Privacy"
        description="Reform in Focus collects only anonymous usage analytics and the emails readers give for article alerts. Emails are never sold or shared."
        canonical="/privacy"
      />
      <Navbar />

      <main id="main-content" className={styles.page}>
        <h1 className={styles.heading}>Privacy</h1>
        <p className={styles.updated}>Last updated December 29, 2026</p>

        <div className={styles.prose}>
          <div className={styles.note}>
            <p>
              <strong>In short:</strong> the site counts visits anonymously, and if you sign up for
              article alerts, your email is used for those alerts and nothing else.
            </p>
          </div>

          <h2>What data the site collects</h2>
          <DataWeCollect />

          <h2>Your choices</h2>
          <p>
            You can ask at any time to see, correct or delete anything the site holds about you. Email{' '}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> and it will be handled promptly.
          </p>

          <h2>Children</h2>
          <p>
            The site is written for adults and doesn&apos;t knowingly collect information from children
            under 13.
          </p>

          <p>
            See also the <Link href="/terms">Terms of Use</Link>.
          </p>
        </div>
      </main>
    </>
  );
}
