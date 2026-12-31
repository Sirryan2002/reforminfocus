import type { NextApiRequest, NextApiResponse } from 'next';
import { articleUrl, bylineOf, getPublishedArticles } from '@/lib/publicArticles';
import { AUTHOR_NAME, CONTENT_LICENSE, SITE_NAME, SITE_TAGLINE, SITE_URL } from '@/lib/site';

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// Article HTML goes in CDATA; "]]>" would end it early, so split it.
function cdata(text: string): string {
  return `<![CDATA[${text.replace(/]]>/g, ']]]]><![CDATA[>')}]]>`;
}

/** /feed.xml (rewritten here in next.config.ts): RSS 2.0 feed of the latest articles, with full text. */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const articles = await getPublishedArticles(20);
  if (!articles) {
    return res.status(500).json({ error: 'Failed to generate feed' });
  }

  const items = articles
    .map((article) => {
      const url = articleUrl(article);
      const date = article.published_at ? new Date(article.published_at).toUTCString() : '';
      return `    <item>
      <title>${escapeXml(article.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      ${date ? `<pubDate>${date}</pubDate>` : ''}
      <dc:creator>${escapeXml(bylineOf(article) || AUTHOR_NAME)}</dc:creator>
${article.tags.map((tag) => `      <category>${escapeXml(tag)}</category>`).join('\n')}
      <description>${escapeXml(article.excerpt || '')}</description>
      <content:encoded>${cdata(article.content || '')}</content:encoded>
    </item>`;
    })
    .join('\n');

  const latest = articles[0]?.published_at ? new Date(articles[0].published_at).toUTCString() : new Date().toUTCString();

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escapeXml(SITE_NAME)}</title>
    <link>${SITE_URL}</link>
    <description>${escapeXml(SITE_TAGLINE)}</description>
    <language>en-us</language>
    <copyright>${escapeXml(`Articles by ${AUTHOR_NAME}, licensed ${CONTENT_LICENSE.name}`)}</copyright>
    <lastBuildDate>${latest}</lastBuildDate>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
    <image>
      <url>${SITE_URL}/icon-512.png</url>
      <title>${escapeXml(SITE_NAME)}</title>
      <link>${SITE_URL}</link>
    </image>
${items}
  </channel>
</rss>
`;

  res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=3600');
  return res.status(200).send(xml);
}
