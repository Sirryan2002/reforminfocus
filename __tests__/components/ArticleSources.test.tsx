import { render, screen } from '@testing-library/react';
import { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import ArticleSources from '@/components/ArticleSources';
import ArticleCorrections from '@/components/ArticleCorrections';
import { ArticleBody } from '@/components/article';
import FigureImage from '@/lib/figureImage';
import {
  cleanCorrections,
  cleanSources,
  formatCorrectionDate,
  isSafeUrl,
} from '@/lib/articleSources';

describe('article sources helpers', () => {
  it('accepts only http(s) links', () => {
    expect(isSafeUrl('https://legislature.mi.gov/')).toBe(true);
    expect(isSafeUrl('http://example.com/a b')).toBe(false);
    expect(isSafeUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeUrl('')).toBe(false);
  });

  it('trims sources and drops empty or malformed rows', () => {
    expect(
      cleanSources([
        { title: '  Budget summary ', publisher: 'HFA', date: '', url: ' https://hfa.gov ', archive_url: '' },
        { title: '', publisher: 'Nobody', date: '', url: '', archive_url: '' },
        'not an object',
        null,
      ])
    ).toEqual([
      { title: 'Budget summary', publisher: 'HFA', date: '', url: 'https://hfa.gov', archive_url: '' },
    ]);
    expect(cleanSources(null)).toEqual([]);
  });

  it('drops empty corrections and puts the newest first', () => {
    expect(
      cleanCorrections([
        { date: '2027-01-02', text: 'First fix.' },
        { date: '2027-01-09', text: 'Second fix.' },
        { date: '2027-01-10', text: '   ' },
      ])
    ).toEqual([
      { date: '2027-01-09', text: 'Second fix.' },
      { date: '2027-01-02', text: 'First fix.' },
    ]);
  });

  it('formats correction dates without shifting the day', () => {
    expect(formatCorrectionDate('2027-01-05')).toBe('January 5, 2027');
    expect(formatCorrectionDate('soon')).toBe('soon');
  });
});

describe('ArticleSources', () => {
  it('renders nothing without sources', () => {
    const { container } = render(<ArticleSources sources={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('lists sources with links, and never links unsafe URLs', () => {
    render(
      <ArticleSources
        sources={[
          {
            title: 'FY2026 School Aid Budget',
            publisher: 'House Fiscal Agency',
            date: 'July 2025',
            url: 'https://www.house.mi.gov/hfa',
            archive_url: 'https://web.archive.org/web/2025/https://www.house.mi.gov/hfa',
          },
          { title: 'Sketchy', publisher: '', date: '', url: 'javascript:alert(1)', archive_url: '' },
        ]}
      />
    );

    expect(screen.getByRole('heading', { name: 'Sources' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'FY2026 School Aid Budget' })).toHaveAttribute(
      'href',
      'https://www.house.mi.gov/hfa'
    );
    expect(screen.getByRole('link', { name: 'Archived copy' })).toBeInTheDocument();
    expect(screen.getByText(/House Fiscal Agency, July 2025/)).toBeInTheDocument();
    expect(screen.getByText('Sketchy').closest('a')).toBeNull();
  });
});

describe('ArticleCorrections', () => {
  it('shows dated corrections', () => {
    render(<ArticleCorrections corrections={[{ date: '2027-01-05', text: 'Fixed a figure.' }]} />);
    expect(screen.getByText('Correction, January 5, 2027:')).toBeInTheDocument();
    expect(screen.getByText(/Fixed a figure\./)).toBeInTheDocument();
  });

  it('renders nothing without corrections', () => {
    const { container } = render(<ArticleCorrections corrections={null} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe('image captions', () => {
  const makeEditor = (content: string) =>
    new Editor({ extensions: [StarterKit, FigureImage], content });

  it('saves a captioned image as a figure and reads it back', () => {
    const editor = makeEditor('<p>Intro</p><img src="https://example.com/chart.png" alt="Chart">');
    editor.commands.setNodeSelection(editor.state.doc.child(0).nodeSize);
    editor.commands.updateAttributes('image', { caption: 'Source: CEPI, 2019–2025.' });

    const html = editor.getHTML();
    expect(html).toContain('<figure class="article-figure">');
    expect(html).toContain('<figcaption>Source: CEPI, 2019–2025.</figcaption>');
    expect(html).not.toContain('caption=');
    editor.destroy();

    const reopened = makeEditor(html);
    expect(reopened.getHTML()).toBe(html);
    reopened.destroy();
  });

  it('keeps images without a caption as plain <img>', () => {
    const editor = makeEditor('<img src="https://example.com/photo.png">');
    expect(editor.getHTML()).not.toContain('<figure');
    editor.destroy();
  });

  it('survives article rendering', () => {
    render(
      <ArticleBody articleContent='<figure class="article-figure"><img src="https://example.com/chart.png" alt="Chart"><figcaption>Source: CEPI.</figcaption></figure>' />
    );
    expect(screen.getByRole('img', { name: 'Chart' }).closest('figure')).not.toBeNull();
    expect(screen.getByText('Source: CEPI.').tagName).toBe('FIGCAPTION');
  });
});
