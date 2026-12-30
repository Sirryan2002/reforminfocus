import fs from 'fs';
import path from 'path';
import Head from 'next/head';
import Link from 'next/link';
import type { GetStaticProps } from 'next';
import Navbar from '@/components/navbar';
import SEOHead from '@/components/SEOHead';
import styles from '@/styles/Page.module.css';
import { serializeJsonLd } from '@/lib/jsonLd';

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
        description="Ryan Longo, author of Reform in Focus, has spent more than five years researching and writing about Michigan education policy and finance."
        canonical="/about"
        {...(hasPhoto ? { ogImage: PHOTO_PATH, ogImageAlt: 'Ryan Longo' } : {})}
      />
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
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
              Ryan Longo is the author of Reform in Focus. He has spent more than five years following,
              researching and writing about education policy and finance in Michigan, with experience
              in both qualitative and quantitative analysis of Michigan&apos;s School Aid Budget and
              historic federal education law. He holds dual degrees in economics and in social
              relations &amp; policy from Michigan State University.
            </p>
            <p>
              Outside of his work on education policy, Ryan is a data analyst at Michigan Virtual,
              where he helps support K-12 online learning across Michigan. Before joining Michigan
              Virtual, he spent three months as a substitute teacher in Lansing Public Schools. He is
              also a teaching artist at All of the Above Hip Hop Academy in downtown Lansing.
            </p>
            <p>
              He started Reform in Focus to explain Michigan education policy in plain language for
              anyone interested, from parents and teachers to students, and to help readers have
              informed conversations about the finer details of our public education system.
            </p>
            <p>
              The views on this blog are his own and don&apos;t represent those of his employers or
              any other organization.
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
