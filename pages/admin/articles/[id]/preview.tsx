import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { withAuth } from '@/lib/withAuth';
import { supabase } from '@/lib/supabase';
import { loadPreviewSnapshot } from '@/lib/articlePreview';
import Article, { ArticleHeader, ArticleBody } from '@/components/article';
import Navbar from '@/components/navbar';
import SEOHead from '@/components/SEOHead';
import AuthorByline, { AuthorBylineLegacy } from '@/components/AuthorByline';
import ArticleTags from '@/components/TagBadge';
import AIDisclosure from '@/components/AIDisclosure';
import SubscribeCTA from '@/components/SubscribeCTA';
import ArticleSources from '@/components/ArticleSources';
import ArticleCorrections from '@/components/ArticleCorrections';
import type { Json } from '@/types/database';
import type { Article as ArticleRow, AuthorSummary, Tag } from '@/types';

type PreviewArticle = {
  title: string;
  excerpt: string;
  content: string;
  featured_image_url: string | null;
  author_name: string | null;
  ai_disclosure: string | null;
  sources: Json;
  corrections: Json;
  published: boolean;
  published_at: string | null;
  updated_at: string | null;
  slug: string | null;
  authors: AuthorSummary[];
  tags: Tag[];
};

const AUTHOR_FIELDS = 'id, name, slug, avatar_url, title';

async function fetchAuthorsByIds(ids: number[]): Promise<AuthorSummary[]> {
  if (ids.length === 0) return [];
  const { data } = await supabase.from('authors').select(AUTHOR_FIELDS).in('id', ids);
  const byId = new Map((data as AuthorSummary[] | null ?? []).map((a) => [a.id, a]));
  return ids.map((id) => byId.get(id)).filter((a): a is AuthorSummary => Boolean(a));
}

async function fetchTagsByIds(ids: number[]): Promise<Tag[]> {
  if (ids.length === 0) return [];
  const { data } = await supabase.from('tags').select('id, name, slug, description, color').in('id', ids);
  return ((data as Tag[] | null) ?? []).sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Shows an article, draft or published, as readers would see it. Only admins
 * can open it, and drafts load because row level security lets admins read them.
 * Opened from the editor with ?unsaved=1, it shows the editor's unsaved changes.
 */
function ArticlePreviewPage() {
  const router = useRouter();
  const [article, setArticle] = useState<PreviewArticle | null>(null);
  const [showingUnsaved, setShowingUnsaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!router.isReady) return;
    const id = String(router.query.id ?? '');
    const snapshot = router.query.unsaved ? loadPreviewSnapshot(id) : null;
    const numericId = /^\d+$/.test(id) ? Number(id) : null;

    const load = async () => {
      let saved: ArticleRow | null = null;
      let authors: AuthorSummary[] = [];
      let tags: Tag[] = [];

      if (numericId !== null) {
        const { data, error: articleError } = await supabase
          .from('articles')
          .select('*')
          .eq('id', numericId)
          .maybeSingle();
        if (articleError) console.error('Error loading article preview:', articleError);
        saved = data as ArticleRow | null;

        if (saved) {
          const [{ data: authorLinks }, { data: tagLinks }] = await Promise.all([
            supabase
              .from('article_authors')
              .select(`author_order, authors (${AUTHOR_FIELDS})`)
              .eq('article_id', numericId)
              .order('author_order', { ascending: true }),
            supabase
              .from('article_tags')
              .select('tags (id, name, slug, description, color)')
              .eq('article_id', numericId),
          ]);
          authors = ((authorLinks ?? []) as Array<{ authors: AuthorSummary | null }>)
            .map((link) => link.authors)
            .filter((a): a is AuthorSummary => a !== null);
          tags = ((tagLinks ?? []) as Array<{ tags: Tag | null }>)
            .map((link) => link.tags)
            .filter((t): t is Tag => t !== null);
        }
      }

      if (!saved && !snapshot) {
        setError('Article not found.');
        return;
      }

      if (snapshot) {
        authors = await fetchAuthorsByIds(snapshot.author_ids);
        if (snapshot.tag_ids) tags = await fetchTagsByIds(snapshot.tag_ids);
      }

      setShowingUnsaved(Boolean(snapshot));
      setArticle({
        title: snapshot?.title ?? saved?.title ?? '',
        excerpt: snapshot?.excerpt ?? saved?.excerpt ?? '',
        content: snapshot?.content ?? saved?.content ?? '',
        featured_image_url: snapshot ? snapshot.featured_image_url : saved?.featured_image_url ?? null,
        author_name: (snapshot ? snapshot.author_name : saved?.author_name) || null,
        ai_disclosure: (snapshot ? snapshot.ai_disclosure : saved?.ai_disclosure) || null,
        sources: (snapshot ? snapshot.sources : saved?.sources) ?? [],
        corrections: (snapshot ? snapshot.corrections : saved?.corrections) ?? [],
        published: saved?.published ?? false,
        published_at: saved?.published_at ?? null,
        updated_at: saved?.updated_at ?? null,
        slug: saved?.slug ?? null,
        authors,
        tags,
      });
    };

    load().catch((err) => {
      console.error('Error loading article preview:', err);
      setError('Could not load the preview.');
    });
  }, [router.isReady, router.query.id, router.query.unsaved]);

  const id = String(router.query.id ?? '');
  const editHref = /^\d+$/.test(id) ? `/admin/articles/${id}/edit` : '/admin/articles/new';

  return (
    <>
      <SEOHead
        title={article ? `Preview: ${article.title || 'Untitled'}` : 'Preview'}
        description="Draft preview"
        noindex
      />

      <div
        role="status"
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 100,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.5rem 1rem',
          padding: '0.625rem 1rem',
          backgroundColor: 'var(--neutral-900)',
          color: 'var(--white)',
          fontFamily: 'system-ui, sans-serif',
          fontSize: '0.875rem',
        }}
      >
        <span>
          <strong>Preview</strong>
          {article && (
            <>
              {' · '}
              {article.published ? 'Published' : 'Draft: readers can’t see this yet'}
              {showingUnsaved && ' · Includes unsaved changes'}
            </>
          )}
        </span>
        <span style={{ display: 'flex', gap: '1rem' }}>
          {article?.published && article.slug && (
            <Link href={`/articles/${article.slug}`} style={{ color: 'var(--white)' }}>
              View live page
            </Link>
          )}
          <Link href={editHref} style={{ color: 'var(--white)' }}>
            Back to editor
          </Link>
        </span>
      </div>

      <Navbar />

      {error && (
        <p style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--neutral-700)' }}>{error}</p>
      )}

      {!error && !article && (
        <p style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--neutral-500)' }}>Loading preview…</p>
      )}

      {article && (
        <Article>
          <ArticleHeader title={article.title || 'Untitled'} subtitle={article.excerpt} />

          <div className="article-meta-bar">
            <div className="article-meta-bar__byline">
              {article.authors.length > 0 ? (
                <AuthorByline
                  authors={article.authors}
                  publishedAt={article.published_at}
                  updatedAt={article.updated_at}
                  showAvatars={true}
                  size="small"
                />
              ) : article.author_name ? (
                <AuthorBylineLegacy authorName={article.author_name} publishedAt={article.published_at} />
              ) : null}
            </div>
          </div>

          {article.featured_image_url && (
            <div className="ArticleFeaturedImage">
              <img src={article.featured_image_url} alt={article.title} />
            </div>
          )}

          <ArticleBody articleContent={article.content} />

          <ArticleCorrections corrections={article.corrections} />
          <ArticleSources sources={article.sources} />

          {article.tags.length > 0 && <ArticleTags tags={article.tags} />}

          <AIDisclosure text={article.ai_disclosure} />

          <SubscribeCTA />
        </Article>
      )}
    </>
  );
}

export default withAuth(ArticlePreviewPage);
