import { supabase } from '@/lib/supabase';
import type { Json } from '@/types/database';
import { SITE_URL } from '@/lib/site';

/** A published article with its author names and tag names, for feeds and llms.txt. */
export type PublicArticle = {
  id: number;
  slug: string | null;
  title: string;
  excerpt: string;
  content: string;
  published_at: string | null;
  updated_at: string | null;
  author_name: string | null;
  ai_disclosure: string | null;
  sources: Json;
  corrections: Json;
  authors: string[];
  tags: string[];
};

const FIELDS =
  'id, slug, title, excerpt, content, published_at, updated_at, author_name, ai_disclosure, sources, corrections';

type Row = Omit<PublicArticle, 'authors' | 'tags'>;

async function withAuthorsAndTags(rows: Row[]): Promise<PublicArticle[]> {
  const ids = rows.map((row) => row.id);
  const authors = new Map<number, string[]>();
  const tags = new Map<number, string[]>();

  if (ids.length > 0) {
    const [{ data: authorLinks, error: authorError }, { data: tagLinks, error: tagError }] = await Promise.all([
      supabase
        .from('article_authors')
        .select('article_id, author_order, authors (name)')
        .in('article_id', ids)
        .order('author_order', { ascending: true }),
      supabase.from('article_tags').select('article_id, tags (name)').in('article_id', ids),
    ]);
    if (authorError) console.error('Error loading article authors:', authorError);
    if (tagError) console.error('Error loading article tags:', tagError);

    for (const link of (authorLinks ?? []) as Array<{ article_id: number; authors: { name: string } | null }>) {
      if (link.authors) authors.set(link.article_id, [...(authors.get(link.article_id) ?? []), link.authors.name]);
    }
    for (const link of (tagLinks ?? []) as Array<{ article_id: number; tags: { name: string } | null }>) {
      if (link.tags) tags.set(link.article_id, [...(tags.get(link.article_id) ?? []), link.tags.name]);
    }
  }

  return rows.map((row) => ({
    ...row,
    authors: authors.get(row.id) ?? [],
    tags: (tags.get(row.id) ?? []).sort((a, b) => a.localeCompare(b)),
  }));
}

/** Published articles, newest first. Returns null if the database query fails. */
export async function getPublishedArticles(limit = 500): Promise<PublicArticle[] | null> {
  const { data, error } = await supabase
    .from('articles')
    .select(FIELDS)
    .eq('published', true)
    .order('published_at', { ascending: false })
    .limit(limit);

  if (error || !data) {
    console.error('Error loading published articles:', error);
    return null;
  }
  return withAuthorsAndTags(data as Row[]);
}

/** One published article by slug, or null if there's none (or the query fails). */
export async function getPublishedArticleBySlug(slug: string): Promise<PublicArticle | null> {
  const { data, error } = await supabase
    .from('articles')
    .select(FIELDS)
    .eq('slug', slug)
    .eq('published', true)
    .maybeSingle();

  if (error) console.error('Error loading article:', error);
  if (!data) return null;
  const [article] = await withAuthorsAndTags([data as Row]);
  return article;
}

export function articleUrl(article: Pick<PublicArticle, 'id' | 'slug'>): string {
  return article.slug ? `${SITE_URL}/articles/${article.slug}` : `${SITE_URL}/article/${article.id}`;
}

/** Plain-text (Markdown) copy of the article, for AI agents. Only articles with a slug have one. */
export function articleMarkdownUrl(article: Pick<PublicArticle, 'slug'>): string | null {
  return article.slug ? `${SITE_URL}/articles/${article.slug}.md` : null;
}

export function bylineOf(article: Pick<PublicArticle, 'authors' | 'author_name'>): string {
  if (article.authors.length > 0) return article.authors.join(' and ');
  return article.author_name || '';
}
