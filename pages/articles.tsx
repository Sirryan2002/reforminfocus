import type { GetServerSideProps } from 'next';
import Link from 'next/link';
import Navbar from '@/components/navbar';
import SEOHead from '@/components/SEOHead';
import { supabase } from '@/lib/supabase';
import type { Article } from '@/types';
import styles from '@/styles/Posts.module.css';

type PostSummary = Pick<
  Article,
  'id' | 'easyid' | 'slug' | 'title' | 'excerpt' | 'published_at' | 'read_time_minutes'
>;

const formatDate = (date: string | null) =>
  date
    ? new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : '';

export default function Posts({ posts }: { posts: PostSummary[] }) {
  return (
    <>
      <SEOHead
        title="Posts"
        description="Every Reform in Focus post, newest first."
        canonical="/articles"
      />
      <Navbar />

      <main id="main-content" className={styles.page}>
        <h1 className={styles.heading}>Posts</h1>

        {posts.length === 0 ? (
          <p className={styles.empty}>No posts yet.</p>
        ) : (
          <ol className={styles.list}>
            {posts.map((post) => (
              <li key={post.id} className={styles.post}>
                <Link href={post.slug ? `/articles/${post.slug}` : `/article/${post.easyid}`}>
                  <h2 className={styles.title}>{post.title}</h2>
                </Link>
                <p className={styles.meta}>
                  {formatDate(post.published_at)}
                  {post.read_time_minutes ? ` · ${post.read_time_minutes} min read` : ''}
                </p>
                {post.excerpt && <p className={styles.excerpt}>{post.excerpt}</p>}
              </li>
            ))}
          </ol>
        )}
      </main>
    </>
  );
}

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');

  const { data, error } = await supabase
    .from('articles')
    .select('id, easyid, slug, title, excerpt, published_at, read_time_minutes')
    .eq('published', true)
    .order('published_at', { ascending: false });

  if (error) {
    console.error('Error loading posts:', error);
  }

  return { props: { posts: data ?? [] } };
};
