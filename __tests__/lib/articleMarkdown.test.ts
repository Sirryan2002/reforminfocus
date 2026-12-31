/**
 * @jest-environment node
 */
import { articleToMarkdown, htmlToMarkdown } from '@/lib/articleMarkdown';
import type { PublicArticle } from '@/lib/publicArticles';

const base: PublicArticle = {
  id: 1,
  slug: 'test-article',
  title: 'A Test Article',
  excerpt: 'What it is about.',
  content: '<p>Hello.</p>',
  published_at: '2026-12-30T21:35:38Z',
  updated_at: null,
  author_name: null,
  ai_disclosure: null,
  sources: [],
  corrections: [],
  authors: ['Ryan Longo'],
  tags: [],
};

describe('htmlToMarkdown', () => {
  it('puts notes in brackets after the phrase', () => {
    expect(htmlToMarkdown('<p>The <span data-note="A union survey.">MEA</span> says.</p>')).toBe(
      'The MEA [Note: A union survey.] says.'
    );
  });

  it('turns captioned images into an image and an italic caption', () => {
    const html =
      '<figure class="article-figure"><img src="https://example.com/c.png" alt="Chart [2026]"><figcaption>Source: MDE</figcaption></figure>';
    expect(htmlToMarkdown(html)).toBe('![Chart 2026](https://example.com/c.png)\n*Source: MDE*');
  });

  it('drops bold inside headings but keeps links', () => {
    expect(htmlToMarkdown('<h2><strong>What the data says</strong></h2><p>See <a href="https://x.org">this</a>.</p>')).toBe(
      '## What the data says\n\nSee [this](https://x.org).'
    );
  });
});

describe('articleToMarkdown', () => {
  it('includes the header, licence, text, corrections, sources and AI note', () => {
    const md = articleToMarkdown({
      ...base,
      corrections: [{ date: '2027-01-05', text: 'Fixed a number.' }],
      sources: [
        { title: 'Budget summary', publisher: 'House Fiscal Agency', date: 'July 2025', url: 'https://hfa.gov/b.pdf', archive_url: '' },
        { title: 'Bad link', publisher: '', date: '', url: 'javascript:alert(1)', archive_url: '' },
      ],
      ai_disclosure: 'AI helped check grammar.',
    });

    expect(md).toMatch(/^# A Test Article\n\n> What it is about\.\n\nBy Ryan Longo · Published December 30, 2026/);
    expect(md).toContain('Source: https://blog.ryanlongo.net/articles/test-article');
    expect(md).toContain('License: CC BY 4.0');
    expect(md).toContain('Hello.');
    expect(md).toContain('## Corrections\n\n- January 5, 2027: Fixed a number.');
    expect(md).toContain('1. Budget summary. House Fiscal Agency. July 2025. https://hfa.gov/b.pdf');
    expect(md).toContain('2. Bad link.\n');
    expect(md).not.toContain('javascript:');
    expect(md).toContain('## How AI was used in this article\n\nAI helped check grammar.');
  });
});
