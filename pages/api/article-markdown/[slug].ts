import type { NextApiRequest, NextApiResponse } from 'next';
import { getPublishedArticleBySlug } from '@/lib/publicArticles';
import { SITE_URL } from '@/lib/site';
import { articleToMarkdown } from '@/lib/articleMarkdown';

/**
 * /articles/<slug>.md (rewritten here in next.config.ts): the article as plain
 * Markdown, so AI agents can read it without the page's layout and scripts.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { slug } = req.query;
  if (typeof slug !== 'string' || !/^[a-z0-9-]{1,200}$/.test(slug)) {
    return res.status(404).send('Not found');
  }

  const article = await getPublishedArticleBySlug(slug);
  if (!article) {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    return res.status(404).send('Article not found.\n');
  }

  res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
  // The HTML page is the one search engines should index.
  res.setHeader('X-Robots-Tag', 'noindex');
  res.setHeader('Link', `<${SITE_URL}/articles/${slug}>; rel="canonical"`);
  return res.status(200).send(articleToMarkdown(article));
}
