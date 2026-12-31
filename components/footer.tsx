import Link from 'next/link';
import { CONTENT_LICENSE } from '@/lib/site';
import styles from '@/styles/Footer.module.css';

const READ_LINKS = [
  { href: '/articles', label: 'Posts' },
  { href: '/subscribe', label: 'Article alerts' },
  { href: '/search', label: 'Search' },
  { href: '/about', label: 'About the author' },
];

const SITE_LINKS = [
  { href: '/contact', label: 'Contact' },
  { href: '/terms', label: 'Terms of Use' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/license', label: 'Licensing' },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.columns}>
          <div>
            <p className={styles.brand}>Reform in Focus</p>
            <p className={styles.tagline}>
              Plain-language analysis of where Michigan&apos;s K-12 education reform is heading.
            </p>
          </div>

          <nav aria-label="Footer">
            <ul className={styles.list}>
              {READ_LINKS.map(link => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <ul className={styles.list}>
            {SITE_LINKS.map(link => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
            {/* A plain link: the feed is an XML file, not a page. */}
            <li>
              <a href="/feed.xml" type="application/rss+xml">RSS feed</a>
            </li>
          </ul>
        </div>

        <p className={styles.legal}>
          © {currentYear} Ryan Longo. Articles are licensed{' '}
          <a href={CONTENT_LICENSE.url} rel="license">
            {CONTENT_LICENSE.name}
          </a>
          ; the site&apos;s code is <Link href="/license">MIT</Link>.
        </p>
      </div>
    </footer>
  );
}
