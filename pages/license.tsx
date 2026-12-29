import Link from 'next/link';
import Navbar from '@/components/navbar';
import SEOHead from '@/components/SEOHead';
import { CONTACT_EMAIL, CONTENT_LICENSE, REPO_URL } from '@/lib/site';
import styles from '@/styles/Page.module.css';

export default function Licensing() {
  return (
    <>
      <SEOHead
        title="Licensing"
        description="Reform in Focus articles are licensed CC BY 4.0: share and adapt them with credit and a link. The site's code is MIT licensed."
        canonical="/license"
      />
      <Navbar />

      <main id="main-content" className={styles.page}>
        <h1 className={styles.heading}>Licensing</h1>
        <p className={styles.updated}>Last updated December 29, 2026</p>

        <div className={styles.prose}>
          <h2>Articles</h2>
          <p>
            Articles and original charts on Reform in Focus are © Ryan Longo and licensed under the{' '}
            <a href={CONTENT_LICENSE.url} rel="license">
              {CONTENT_LICENSE.fullName} license ({CONTENT_LICENSE.name})
            </a>
            .
          </p>
          <p>That means you can, for any purpose, including commercial use:</p>
          <ul>
            <li>
              <strong>Share</strong> them: copy, print, email, post or republish them in any format.
            </li>
            <li>
              <strong>Adapt</strong> them: quote, excerpt, translate, or build on them in your own
              work.
            </li>
          </ul>
          <p>As long as you:</p>
          <ul>
            <li>Credit Ryan Longo and Reform in Focus.</li>
            <li>Link to the original article and to the license.</li>
            <li>Say if you changed anything.</li>
            <li>Don&apos;t suggest that Reform in Focus endorses you or your use.</li>
          </ul>

          <h3>How to credit an article</h3>
          <div className={styles.note}>
            <p>
              &ldquo;[Article title]&rdquo; by Ryan Longo, Reform in Focus, [link to the article].
              Licensed under CC BY 4.0.
            </p>
          </div>
          <p>
            School boards, districts, teachers and parent groups are especially welcome to reuse
            articles in newsletters, packets and presentations.
          </p>

          <h2>What the license doesn&apos;t cover</h2>
          <ul>
            <li>
              Material from other people that appears in an article, such as quotations, data, photos
              or charts from other sources. It stays under its owner&apos;s terms; check the credit next
              to it.
            </li>
            <li>The Reform in Focus name and logo.</li>
          </ul>

          <h2>Code</h2>
          <p>
            The code that runs this site is open source under the MIT License. It&apos;s on{' '}
            <a href={REPO_URL}>GitHub</a>.
          </p>

          <h2>Questions</h2>
          <p>
            If you want to use something in a way this doesn&apos;t cover, email{' '}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or use the{' '}
            <Link href="/contact">contact form</Link>.
          </p>
        </div>
      </main>
    </>
  );
}
