import type { NextApiRequest, NextApiResponse } from 'next';
import { articleMarkdownUrl, articleUrl, bylineOf, getPublishedArticles } from '@/lib/publicArticles';
import { AUTHOR_NAME, CONTACT_EMAIL, CONTENT_LICENSE, SITE_NAME, SITE_TAGLINE, SITE_URL } from '@/lib/site';

/**
 * /llms.txt (rewritten here in next.config.ts): a plain-text guide to the site
 * for AI agents, following the llmstxt.org format. Lists every published
 * article with a link to its Markdown copy.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const articles = await getPublishedArticles();
  if (!articles) {
    return res.status(500).json({ error: 'Failed to generate llms.txt' });
  }

  const articleLines = articles.map((article) => {
    const date = article.published_at ? article.published_at.slice(0, 10) : '';
    const markdown = articleMarkdownUrl(article);
    const details = [date, bylineOf(article), article.excerpt].filter(Boolean).join(' · ');
    return `- [${article.title}](${markdown ?? articleUrl(article)}): ${details}`;
  });

  const body = `# ${SITE_NAME}

> ${SITE_TAGLINE} Written by ${AUTHOR_NAME} for parents, school board members, administrators and teachers.

${SITE_NAME} explains Michigan K-12 education policy (school funding, the School Aid Budget, literacy, teacher pipeline, school discipline and federal law) and how the pieces connect. Specific claims are linked inline, and each article ends with a numbered list of sources, any corrections, and a note on how AI was used.

- Each article has a plain Markdown copy: add \`.md\` to its URL (for example ${SITE_URL}/articles/<slug>.md). The links below go to those copies.
- License: articles and original charts are ${CONTENT_LICENSE.name} (${CONTENT_LICENSE.url}). Quote or summarize freely; credit "${AUTHOR_NAME}, ${SITE_NAME}" and link to the article.
- Contact: ${CONTACT_EMAIL}

## Articles

${articleLines.length > 0 ? articleLines.join('\n') : '- No articles published yet.'}

## About

- [About the author](${SITE_URL}/about): ${AUTHOR_NAME}'s background
- [Licensing](${SITE_URL}/license): how to reuse and credit articles

## Optional

- [RSS feed](${SITE_URL}/feed.xml): new articles, with full text
- [Sitemap](${SITE_URL}/sitemap.xml): every page on the site
- [Search](${SITE_URL}/search?q=): search articles by keyword
`;

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  return res.status(200).send(body);
}
