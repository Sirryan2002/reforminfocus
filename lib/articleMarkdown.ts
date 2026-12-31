import TurndownService from 'turndown';
import {
  cleanCorrections,
  cleanSources,
  formatCorrectionDate,
  isSafeUrl,
} from '@/lib/articleSources';
import { articleUrl, bylineOf, type PublicArticle } from '@/lib/publicArticles';
import { CONTENT_LICENSE, SITE_NAME } from '@/lib/site';

function makeTurndown(): TurndownService {
  const turndown = new TurndownService({
    headingStyle: 'atx',
    bulletListMarker: '-',
    codeBlockStyle: 'fenced',
    emDelimiter: '*',
  });

  // Notes (lib/noteMark.ts): readers tap a *; in plain text the note follows in brackets.
  turndown.addRule('note', {
    filter: (node) => node.nodeName === 'SPAN' && Boolean(node.getAttribute('data-note')),
    replacement: (content, node) => `${content} [Note: ${(node as HTMLElement).getAttribute('data-note')}]`,
  });

  // Headings are often bolded in the editor; "## **Title**" is noise, so drop the bold.
  turndown.addRule('boldInHeading', {
    filter: (node) =>
      (node.nodeName === 'STRONG' || node.nodeName === 'B') &&
      /^H[1-6]$/.test(node.parentNode?.nodeName ?? ''),
    replacement: (content) => content,
  });

  // Captioned images (lib/figureImage.ts): the image, then its caption in italics.
  turndown.addRule('figure', {
    filter: 'figure',
    replacement: (_content, node) => {
      const figure = node as HTMLElement;
      const img = figure.querySelector('img');
      const caption = figure.querySelector('figcaption')?.textContent?.trim();
      const src = img?.getAttribute('src');
      const alt = (img?.getAttribute('alt') || '').replace(/[[\]]/g, '');
      const image = src && isSafeUrl(src) ? `![${alt}](${src})` : alt ? `[Image: ${alt}]` : '';
      return `\n\n${image}${caption ? `\n*${caption}*` : ''}\n\n`;
    },
  });

  return turndown;
}

export function htmlToMarkdown(html: string): string {
  return makeTurndown().turndown(html);
}

function formatDate(date: string | null): string {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'America/Detroit',
  });
}

/** The whole article as a Markdown document: header, text, corrections, sources, AI disclosure. */
export function articleToMarkdown(article: PublicArticle): string {
  const url = articleUrl(article);
  const byline = bylineOf(article);
  const meta = [
    byline && `By ${byline}`,
    article.published_at && `Published ${formatDate(article.published_at)}`,
  ].filter(Boolean);

  const parts: string[] = [
    `# ${article.title}`,
    article.excerpt ? `> ${article.excerpt}` : '',
    meta.join(' · '),
    [
      `Source: ${url}`,
      `Publication: ${SITE_NAME}`,
      `License: ${CONTENT_LICENSE.name} (${CONTENT_LICENSE.url}). Credit "${byline || SITE_NAME}, ${SITE_NAME}" and link to the article.`,
    ].join('  \n'),
    '---',
    htmlToMarkdown(article.content),
  ];

  const corrections = cleanCorrections(article.corrections);
  if (corrections.length > 0) {
    parts.push(
      '## Corrections',
      corrections.map((c) => `- ${formatCorrectionDate(c.date)}: ${c.text}`).join('\n')
    );
  }

  const sources = cleanSources(article.sources);
  if (sources.length > 0) {
    parts.push(
      '## Sources',
      sources
        .map((source, i) => {
          const label = [source.title || source.url, source.publisher, source.date].filter(Boolean).join('. ');
          const link = isSafeUrl(source.url) ? ` ${source.url}` : '';
          const archive = isSafeUrl(source.archive_url) ? ` (archived copy: ${source.archive_url})` : '';
          return `${i + 1}. ${label}.${link}${archive}`;
        })
        .join('\n')
    );
  }

  if (article.ai_disclosure?.trim()) {
    parts.push('## How AI was used in this article', article.ai_disclosure.trim());
  }

  return parts.filter((part) => part.trim() !== '').join('\n\n') + '\n';
}
