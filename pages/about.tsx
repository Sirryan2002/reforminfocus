import fs from 'fs';
import path from 'path';
import Head from 'next/head';
import Link from 'next/link';
import type { GetStaticProps } from 'next';
import Navbar from '@/components/navbar';
import SEOHead from '@/components/SEOHead';
import styles from '@/styles/Page.module.css';

// Put the professional photo here (portrait, about 4:5). Until it exists the
// page shows an initial instead.
const PHOTO_PATH = '/images/ryan-longo.jpg';

const LINKS = {
  linkedin: 'https://www.linkedin.com/in/ryan-longo-094454239/',
  website: 'https://ryanlongo.net',
};

interface AboutProps {
  hasPhoto: boolean;
}

export default function About({ hasPhoto }: AboutProps) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Ryan Longo',
    url: 'https://blog.ryanlongo.net/about',
    jobTitle: 'Data Analyst',
    worksFor: { '@type': 'Organization', name: 'Michigan Virtual' },
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Michigan State University' },
    ...(hasPhoto ? { image: `https://blog.ryanlongo.net${PHOTO_PATH}` } : {}),
    sameAs: [LINKS.linkedin, LINKS.website],
  };

  return (
    <>
      <SEOHead
        title="About the Author"
        description="Ryan Longo is a Michigan education data analyst who writes Reform in Focus, plain-language analysis of where Michigan's K-12 education reform is heading."
        canonical="/about"
        {...(hasPhoto ? { ogImage: PHOTO_PATH, ogImageAlt: 'Ryan Longo' } : {})}
      />
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </Head>
      <Navbar />

      <main id="main-content" className={styles.page}>
        <h1 className={styles.heading}>About the Author</h1>

        <div className={styles.author}>
          {hasPhoto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={PHOTO_PATH} alt="Ryan Longo" className={styles.photo} />
          ) : (
            <div className={styles.photoPlaceholder} aria-hidden="true">
              R
            </div>
          )}

          <div className={styles.prose}>
            <p className={styles.role}>Ryan Longo · Writer, Reform in Focus</p>
            <p>
              Ryan Longo is a data analyst at Michigan Virtual, where he writes SQL and builds the
              reports and dashboards that track K-12 online learning across Michigan. He studied
              economics and education policy at Michigan State University&apos;s James Madison College.
            </p>
            <p>
              Before Michigan Virtual, he was a legislative intern at the Michigan Elementary and
              Middle School Principals Association (MEMSPA), writing briefs on new education laws for
              the state&apos;s principals, and a substitute teacher in Lansing Public Schools, which
              gave him a close look at what policy means in a real classroom. He has presented his
              work at the Michigan Educational Research Association&apos;s annual conference.
            </p>
            <p>
              He started Reform in Focus to explain Michigan education policy in plain language for
              parents, school board members, administrators and teachers, and to show how separate
              reforms connect and where they&apos;re heading.
            </p>
            <p>
              The views on this blog are his own and don&apos;t represent Michigan Virtual or any other
              organization.
            </p>

            <p className={styles.links}>
              <Link href="/articles">Read his articles</Link>
              <a href={LINKS.linkedin}>LinkedIn ↗</a>
              <a href={LINKS.website}>ryanlongo.net ↗</a>
              <Link href="/contact">Get in touch</Link>
            </p>
          </div>
        </div>
      </main>
    </>
  );
}

export const getStaticProps: GetStaticProps<AboutProps> = async () => ({
  props: {
    hasPhoto: fs.existsSync(path.join(process.cwd(), 'public', PHOTO_PATH)),
  },
});
