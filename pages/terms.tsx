import Link from 'next/link';
import Navbar from '@/components/navbar';
import SEOHead from '@/components/SEOHead';
import DataWeCollect from '@/components/legal/DataWeCollect';
import { CONTACT_EMAIL } from '@/lib/site';
import styles from '@/styles/Page.module.css';

export default function TermsOfUse() {
  return (
    <>
      <SEOHead
        title="Terms of Use"
        description="The terms for using Reform in Focus, and the only data the site collects: anonymous usage analytics and emails given for article alerts."
        canonical="/terms"
      />
      <Navbar />

      <main id="main-content" className={styles.page}>
        <h1 className={styles.heading}>Terms of Use</h1>
        <p className={styles.updated}>Last updated December 29, 2026</p>

        <div className={styles.prose}>
          <p>
            Reform in Focus (blog.ryanlongo.net) is a blog by Ryan Longo about Michigan K-12 education
            reform. By using the site, you agree to these terms. They&apos;re meant to be short and
            plain.
          </p>

          <h2>What the site is</h2>
          <p>
            Articles here are analysis and commentary, written to help readers understand education
            policy. They aren&apos;t legal, financial or professional advice. The views are the
            author&apos;s own and don&apos;t represent any employer or organization.
          </p>
          <p>
            Every effort is made to get the facts right, and mistakes are corrected when they&apos;re
            found. Policy changes quickly, though, so check official sources before making decisions
            that depend on it.
          </p>

          <h2>Using the articles</h2>
          <p>
            You&apos;re welcome to share, quote and republish the articles, as long as you credit the
            author and link back. The details are on the <Link href="/license">Licensing</Link> page.
          </p>

          <h2>What data the site collects</h2>
          <DataWeCollect />

          <h2>Please don&apos;t</h2>
          <ul>
            <li>Try to break into, overload or disrupt the site.</li>
            <li>Send spam or automated submissions through the subscribe or contact forms.</li>
            <li>Sign someone else up for alerts without their permission.</li>
          </ul>

          <h2>Links to other sites</h2>
          <p>
            Articles link to sources and other websites. Those sites have their own terms and privacy
            practices, and Reform in Focus isn&apos;t responsible for them.
          </p>

          <h2>No warranty</h2>
          <p>
            The site is provided as is, without any guarantee that it will always be available or free
            of errors. To the extent the law allows, Reform in Focus and its author aren&apos;t liable for
            any loss that comes from using it.
          </p>

          <h2>Changes</h2>
          <p>
            These terms may be updated from time to time. The date at the top shows when they last
            changed. Data you&apos;ve already given won&apos;t be used in new ways without asking you
            first.
          </p>

          <h2>Governing law</h2>
          <p>These terms are governed by the laws of the State of Michigan.</p>

          <h2>Questions</h2>
          <p>
            Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or use the{' '}
            <Link href="/contact">contact form</Link>.
          </p>
        </div>
      </main>
    </>
  );
}
