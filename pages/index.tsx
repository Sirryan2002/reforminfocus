import type { GetServerSideProps } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import Navbar from '@/components/navbar';
import SEOHead from '@/components/SEOHead';
import SubscribeCTA from '@/components/SubscribeCTA';
import { supabase } from '@/lib/supabase';
import { serializeJsonLd } from '@/lib/jsonLd';
import styles from '@/styles/Home.module.css';

/** What the homepage needs from each article. */
type HomeArticle = {
  id: number;
  slug: string | null;
  title: string;
  excerpt: string;
  featured_image_url: string | null;
  published_at: string | null;
  read_time_minutes: number | null;
  article_type: string | null;
  pinned: boolean;
  author_name: string | null;
  authors: string[];
  label: string | null;
};

interface HomeProps {
  lead: HomeArticle | null;
  recent: HomeArticle[];
  loadFailed: boolean;
}

const TYPE_LABELS: Record<string, string> = {
  topic: 'Analysis',
  research: 'Research',
  opinion: 'Opinion',
  understanding: 'Explainer',
};

const AUTHOR_PHOTO = '/images/ryan-longo.jpg';

// Fixed time zone so the date is the same on the server and in the browser.
function formatDate(dateString: string | null): string {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'America/Detroit',
  });
}

function articleUrl(article: HomeArticle): string {
  return article.slug ? `/articles/${article.slug}` : `/article/${article.id}`;
}

function bylineNames(article: HomeArticle): string {
  if (article.authors.length > 0) return article.authors.join(' and ');
  return article.author_name || '';
}

function ArticleMeta({ article }: { article: HomeArticle }) {
  const byline = bylineNames(article);
  return (
    <div className={styles.meta}>
      {byline && <span className={styles.metaAuthor}>By {byline}</span>}
      {article.published_at && (
        <time dateTime={article.published_at}>{formatDate(article.published_at)}</time>
      )}
      {article.read_time_minutes ? <span>{article.read_time_minutes} min read</span> : null}
    </div>
  );
}

export default function Home({ lead, recent, loadFailed }: HomeProps) {
  // Structured data for homepage
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Reform in Focus",
    "url": "https://blog.ryanlongo.net",
    "logo": "https://blog.ryanlongo.net/logo.png",
    "description": "Michigan K-12 Education Reform Analysis - Connecting policy initiatives to show how they relate and where they're heading long-term.",
    "foundingDate": "2024",
    "areaServed": {
      "@type": "State",
      "name": "Michigan"
    },
    "knowsAbout": ["K-12 Education", "Education Reform", "Education Policy", "Michigan Schools"]
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Reform in Focus",
    "url": "https://blog.ryanlongo.net",
    "description": "Michigan K-12 Education Reform Analysis",
    "potentialAction": {
      "@type": "SearchAction",
      "target": {
        "@type": "EntryPoint",
        "urlTemplate": "https://blog.ryanlongo.net/search?q={search_term_string}"
      },
      "query-input": "required name=search_term_string"
    }
  };

  return (
    <>
      <SEOHead
        title="Reform in Focus - Michigan K-12 Education Reform"
        description="Exploring K-12 education reform across Michigan. Connecting policy initiatives to understand where reform is heading long-term. Analysis for parents, school boards, and educators."
        canonical="/"
        ogType="website"
      />

      {/* Structured Data */}
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(websiteSchema) }}
        />
      </Head>

      <Navbar />

      <div className={styles.banner}>
        <h1 className={styles.visuallyHidden}>Reform in Focus</h1>
        <p>Exploring K-12 education reform across Michigan</p>
      </div>

      <main id="main-content" className={styles.main}>
        {loadFailed && <p className={styles.empty}>Articles couldn&rsquo;t be loaded. Please try again shortly.</p>}

        {!loadFailed && !lead && <p className={styles.empty}>The first article is on its way.</p>}

        {lead && <LeadArticle article={lead} />}

        <div className={recent.length > 0 ? styles.columns : `${styles.columns} ${styles.columnsSidebarOnly}`}>
          {recent.length > 0 && (
            <section aria-labelledby="recent-heading">
              <h2 id="recent-heading" className={styles.sectionHeading}>Recent articles</h2>
              <div className={styles.list}>
                {recent.map((article) => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>
            </section>
          )}

          <aside
            className={recent.length > 0 ? styles.sidebar : styles.sidebarWide}
            aria-label="Subscribe and about the author"
          >
            <SubscribeCTA variant="sidebar" />
            <AboutAuthor />
          </aside>
        </div>
      </main>
    </>
  );
}

function LeadArticle({ article }: { article: HomeArticle }) {
  return (
    <article className={styles.lead}>
      <Link href={articleUrl(article)} className={styles.cardLink}>
        <div className={article.featured_image_url ? styles.leadGrid : styles.leadGridNoImage}>
          {article.featured_image_url && (
            <img src={article.featured_image_url} alt="" className={styles.leadImage} />
          )}
          <div>
            {article.label && <span className={styles.badge}>{article.label}</span>}
            <h2 className={styles.leadTitle}>{article.title}</h2>
            <p className={styles.leadExcerpt}>{article.excerpt}</p>
            <ArticleMeta article={article} />
          </div>
        </div>
      </Link>
    </article>
  );
}

function ArticleCard({ article }: { article: HomeArticle }) {
  return (
    <article className={styles.card}>
      <Link href={articleUrl(article)} className={styles.cardLink}>
        <div className={styles.cardInner}>
          {article.featured_image_url && (
            <img src={article.featured_image_url} alt="" className={styles.cardImage} />
          )}
          <div className={styles.cardBody}>
            {article.label && <span className={styles.badgeQuiet}>{article.label}</span>}
            <h3 className={styles.cardTitle}>{article.title}</h3>
            <ArticleMeta article={article} />
            <p className={styles.cardExcerpt}>{article.excerpt}</p>
          </div>
        </div>
      </Link>
    </article>
  );
}

function AboutAuthor() {
  return (
    <section className={styles.about} aria-labelledby="about-heading">
      <h2 id="about-heading" className={styles.aboutHeading}>About the author</h2>
      <div className={styles.aboutPerson}>
        <img src={AUTHOR_PHOTO} alt="" className={styles.aboutPhoto} />
        <div>
          <p className={styles.aboutName}>Ryan Longo</p>
          <p className={styles.aboutRole}>Writer, Reform in Focus</p>
        </div>
      </div>
      <p className={styles.aboutText}>
        Ryan has spent more than five years researching and writing about Michigan education policy and
        school finance. He is a data analyst at Michigan Virtual and holds degrees in economics and social
        relations &amp; policy from Michigan State University.
      </p>
      <Link href="/about" className={styles.aboutLink}>More about Ryan →</Link>
    </section>
  );
}

const ARTICLE_FIELDS =
  'id, slug, title, excerpt, featured_image_url, published_at, read_time_minutes, article_type, pinned, author_name';

export const getServerSideProps: GetServerSideProps<HomeProps> = async ({ res }) => {
  const { data, error } = await supabase
    .from('articles')
    .select(ARTICLE_FIELDS)
    .eq('published', true)
    .order('published_at', { ascending: false })
    .limit(10);

  if (error || !data) {
    console.error('Error loading homepage articles:', error);
    return { props: { lead: null, recent: [], loadFailed: true } };
  }

  type Row = Omit<HomeArticle, 'authors' | 'label'>;
  const rows = data as Row[];
  const ids = rows.map((row) => row.id);

  // Author names and the first tag of each article, in two queries.
  const authorsByArticle = new Map<number, string[]>();
  const tagByArticle = new Map<number, string>();
  if (ids.length > 0) {
    const [{ data: authorLinks, error: authorError }, { data: tagLinks, error: tagError }] = await Promise.all([
      supabase
        .from('article_authors')
        .select('article_id, author_order, authors (name)')
        .in('article_id', ids)
        .order('author_order', { ascending: true }),
      supabase.from('article_tags').select('article_id, tags (name)').in('article_id', ids),
    ]);
    if (authorError) console.error('Error loading homepage authors:', authorError);
    if (tagError) console.error('Error loading homepage tags:', tagError);

    for (const link of (authorLinks ?? []) as Array<{ article_id: number; authors: { name: string } | null }>) {
      if (!link.authors) continue;
      authorsByArticle.set(link.article_id, [...(authorsByArticle.get(link.article_id) ?? []), link.authors.name]);
    }
    const tagNames = new Map<number, string[]>();
    for (const link of (tagLinks ?? []) as Array<{ article_id: number; tags: { name: string } | null }>) {
      if (link.tags) tagNames.set(link.article_id, [...(tagNames.get(link.article_id) ?? []), link.tags.name]);
    }
    for (const [articleId, names] of tagNames) {
      tagByArticle.set(articleId, [...names].sort((a, b) => a.localeCompare(b))[0]);
    }
  }

  const articles: HomeArticle[] = rows.map((row) => ({
    ...row,
    authors: authorsByArticle.get(row.id) ?? [],
    // Badge: the article's topic (first tag), otherwise its type.
    label: tagByArticle.get(row.id) ?? (row.article_type ? TYPE_LABELS[row.article_type] ?? null : null),
  }));

  // The lead is the pinned article, or else the newest one.
  const lead = articles.find((article) => article.pinned) ?? articles[0] ?? null;
  const recent = articles.filter((article) => article !== lead);

  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');

  return { props: { lead, recent, loadFailed: false } };
};
