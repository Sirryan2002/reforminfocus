/**
 * @jest-environment node
 */
// Renders the article body the way the server does (no browser DOM), so the
// article text is in the HTML that search engines and AI agents read.
import { renderToString } from 'react-dom/server';
import { enableServerHtmlRendering } from '@/lib/interweaveServer';
import { ArticleBody, addHeadingIds } from '@/components/article';

const ARTICLE = [
  '<p>Opening paragraph with a <a href="https://example.com/report">linked report</a>.</p>',
  '<h2>What the data says</h2>',
  '<p>Middle paragraph about <span data-note="Aside text.">union surveys</span>.</p>',
  '<h2>What the <em>data</em> says</h2>',
  '<h3>Costs &amp; benefits</h3>',
  '<figure class="article-figure"><img src="https://example.com/chart.png" alt="Chart"><figcaption>Source: MDE</figcaption></figure>',
].join('');

describe('ArticleBody on the server', () => {
  beforeAll(() => enableServerHtmlRendering());

  it('renders the article text, links, notes and figures into the HTML', () => {
    const html = renderToString(<ArticleBody articleContent={ARTICLE} />);

    expect(html).toContain('Opening paragraph with a');
    expect(html).toContain('href="https://example.com/report"');
    expect(html).toContain('union surveys');
    expect(html).toContain('Aside text.');
    expect(html).toContain('Source: MDE');
  });

  it('gives headings the same IDs the browser does, numbering repeats', () => {
    const html = renderToString(<ArticleBody articleContent={ARTICLE} />);

    expect(html).toContain('id="what-the-data-says"');
    expect(html).toContain('id="what-the-data-says-2"');
    expect(html).toContain('id="costs-benefits"');
  });

  it('gives the same output on every render', () => {
    const first = renderToString(<ArticleBody articleContent={ARTICLE} />);
    const second = renderToString(<ArticleBody articleContent={ARTICLE} />);
    expect(second).toBe(first);
  });
});

describe('addHeadingIds', () => {
  it('ignores tags inside headings and decodes entities', () => {
    expect(addHeadingIds('<h2>A <strong>bold</strong> &amp; brave plan&nbsp;now</h2>')).toBe(
      '<h2 data-heading-id="a-bold-brave-plan-now">A <strong>bold</strong> &amp; brave plan&nbsp;now</h2>'
    );
  });

  it('keeps existing attributes and falls back for headings with no letters', () => {
    expect(addHeadingIds('<h3 class="x">***</h3>')).toBe('<h3 class="x" data-heading-id="section">***</h3>');
  });

  it('leaves non-heading HTML alone', () => {
    const html = '<p>Hello <b>world</b></p><header>Not a heading</header>';
    expect(addHeadingIds(html)).toBe(html);
  });
});
