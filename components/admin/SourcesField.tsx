import { useState, type CSSProperties } from 'react';
import { emptySource, isSafeUrl, type ArticleSource } from '@/lib/articleSources';

interface SourcesFieldProps {
  value: ArticleSource[];
  onChange: (sources: ArticleSource[]) => void;
}

const inputStyle: CSSProperties = {
  width: '100%',
  padding: '0.625rem 0.75rem',
  fontSize: '0.9375rem',
  border: '1px solid var(--neutral-300)',
  borderRadius: '6px',
  fontFamily: 'inherit',
};

const smallLabel: CSSProperties = {
  display: 'block',
  fontSize: '0.8125rem',
  fontWeight: 600,
  color: 'var(--neutral-700)',
  marginBottom: '0.25rem',
};

const buttonStyle: CSSProperties = {
  padding: '0.375rem 0.75rem',
  fontSize: '0.8125rem',
  border: '1px solid var(--neutral-300)',
  borderRadius: '4px',
  backgroundColor: 'var(--white)',
  color: 'var(--neutral-700)',
  cursor: 'pointer',
};

/**
 * Editor field for the article's Sources list: the key documents and data the
 * article rests on. Specific claims should still be linked inline in the text.
 */
export default function SourcesField({ value, onChange }: SourcesFieldProps) {
  // Which sources are open for editing, by position. Saved sources start
  // collapsed to a one-line summary; new ones open so they can be filled in.
  const [open, setOpen] = useState<Set<number>>(() => new Set());

  const toggle = (index: number) => {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const update = (index: number, field: keyof ArticleSource, text: string) => {
    onChange(value.map((source, i) => (i === index ? { ...source, [field]: text } : source)));
  };

  const move = (index: number, by: -1 | 1) => {
    const target = index + by;
    if (target < 0 || target >= value.length) return;
    const next = [...value];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
    // Keep each source's open/closed state with it as it moves.
    setOpen((prev) => {
      const moved = new Set(prev);
      const indexOpen = prev.has(index);
      const targetOpen = prev.has(target);
      moved.delete(index);
      moved.delete(target);
      if (indexOpen) moved.add(target);
      if (targetOpen) moved.add(index);
      return moved;
    });
  };

  const remove = (index: number) => {
    const source = value[index];
    if ((source.title || source.url) && !confirm(`Remove "${source.title || source.url}"?`)) return;
    onChange(value.filter((_, i) => i !== index));
    setOpen((prev) => new Set([...prev].filter((i) => i !== index).map((i) => (i > index ? i - 1 : i))));
  };

  const add = () => {
    setOpen((prev) => new Set(prev).add(value.length));
    onChange([...value, emptySource()]);
  };

  const allOpen = value.length > 0 && value.every((_, i) => open.has(i));

  return (
    // minWidth 0: a fieldset is otherwise as wide as its longest unbreakable
    // line (a long link), which pushed the editor past the page frame.
    <fieldset style={{ border: 'none', padding: 0, margin: 0, minWidth: 0 }}>
      <legend style={{ fontWeight: 600, color: 'var(--neutral-800)', marginBottom: '0.5rem' }}>
        Sources{value.length > 0 && <span style={{ fontWeight: 400, color: 'var(--neutral-500)' }}> ({value.length})</span>}
      </legend>
      <div style={{ fontSize: '0.875rem', color: 'var(--neutral-600)', marginBottom: '0.75rem' }}>
        The key documents and data this article rests on, shown as a numbered list at the end.
        Keep linking specific claims inline in the text too. Leave empty to hide the section.
      </div>

      {value.length > 1 && (
        <button
          type="button"
          onClick={() => setOpen(allOpen ? new Set() : new Set(value.map((_, i) => i)))}
          style={{ ...buttonStyle, marginBottom: '0.75rem' }}
        >
          {allOpen ? 'Collapse all' : 'Expand all'}
        </button>
      )}

      {value.map((source, index) => {
        const urlInvalid = source.url.trim() !== '' && !isSafeUrl(source.url);
        const archiveInvalid = source.archive_url.trim() !== '' && !isSafeUrl(source.archive_url);
        const id = (field: string) => `source-${index}-${field}`;

        const isOpen = open.has(index);
        const summary = [source.publisher, source.date].filter((part) => part.trim()).join(', ');
        const hasProblem = urlInvalid || archiveInvalid;

        return (
          <div
            key={index}
            style={{
              border: `1px solid ${hasProblem ? 'var(--accent-red)' : 'var(--neutral-200)'}`,
              borderRadius: '6px',
              padding: isOpen ? '1rem' : '0.5rem 0.75rem',
              marginBottom: isOpen ? '0.75rem' : '0.5rem',
              backgroundColor: 'var(--neutral-50)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: isOpen ? '0.75rem' : 0 }}>
              <button
                type="button"
                onClick={() => toggle(index)}
                aria-expanded={isOpen}
                aria-controls={id('fields')}
                style={{
                  flex: 1,
                  minWidth: 0,
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: '0.5rem',
                  padding: '0.25rem 0',
                  border: 'none',
                  background: 'none',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  fontSize: '0.875rem',
                  color: 'var(--neutral-700)',
                }}
              >
                <span aria-hidden="true" style={{ display: 'inline-block', width: '0.75rem', color: 'var(--neutral-500)' }}>
                  {isOpen ? '▾' : '▸'}
                </span>
                <strong style={{ whiteSpace: 'nowrap' }}>{index + 1}.</strong>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {source.title || source.url || <em style={{ color: 'var(--neutral-500)' }}>Untitled source</em>}
                  {!isOpen && summary && <span style={{ color: 'var(--neutral-500)' }}> · {summary}</span>}
                </span>
                {!isOpen && hasProblem && (
                  <span style={{ color: 'var(--accent-red)', whiteSpace: 'nowrap', fontSize: '0.8125rem' }}>Check link</span>
                )}
              </button>
              <div style={{ display: 'flex', gap: '0.375rem', flexShrink: 0 }}>
                <button type="button" onClick={() => move(index, -1)} disabled={index === 0} style={buttonStyle} aria-label={`Move source ${index + 1} up`}>↑</button>
                <button type="button" onClick={() => move(index, 1)} disabled={index === value.length - 1} style={buttonStyle} aria-label={`Move source ${index + 1} down`}>↓</button>
                <button type="button" onClick={() => remove(index)} style={{ ...buttonStyle, color: 'var(--accent-red)' }}>Remove</button>
              </div>
            </div>

            <div id={id('fields')} hidden={!isOpen}>
            <div style={{ marginBottom: '0.625rem' }}>
              <label htmlFor={id('title')} style={smallLabel}>Title</label>
              <input
                id={id('title')}
                value={source.title}
                onChange={(e) => update(index, 'title', e.target.value)}
                placeholder="e.g. FY2026 K-12 School Aid Budget Summary"
                style={inputStyle}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '0.625rem', marginBottom: '0.625rem' }}>
              <div>
                <label htmlFor={id('publisher')} style={smallLabel}>Publisher</label>
                <input
                  id={id('publisher')}
                  value={source.publisher}
                  onChange={(e) => update(index, 'publisher', e.target.value)}
                  placeholder="e.g. House Fiscal Agency"
                  style={inputStyle}
                />
              </div>
              <div>
                <label htmlFor={id('date')} style={smallLabel}>Date</label>
                <input
                  id={id('date')}
                  value={source.date}
                  onChange={(e) => update(index, 'date', e.target.value)}
                  placeholder="e.g. July 2025"
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={{ marginBottom: '0.625rem' }}>
              <label htmlFor={id('url')} style={smallLabel}>Link</label>
              <input
                id={id('url')}
                type="url"
                value={source.url}
                onChange={(e) => update(index, 'url', e.target.value)}
                placeholder="https://"
                aria-invalid={urlInvalid}
                style={{ ...inputStyle, borderColor: urlInvalid ? 'var(--accent-red)' : 'var(--neutral-300)' }}
              />
              {urlInvalid && (
                <div style={{ fontSize: '0.8125rem', color: 'var(--accent-red)', marginTop: '0.25rem' }}>
                  Links must start with http:// or https://, or they won&apos;t be shown.
                </div>
              )}
            </div>

            <div>
              <label htmlFor={id('archive')} style={smallLabel}>
                Archived copy <span style={{ fontWeight: 400, color: 'var(--neutral-500)' }}>(optional, in case the link moves)</span>
              </label>
              <input
                id={id('archive')}
                type="url"
                value={source.archive_url}
                onChange={(e) => update(index, 'archive_url', e.target.value)}
                placeholder="https://web.archive.org/web/…"
                aria-invalid={archiveInvalid}
                style={{ ...inputStyle, borderColor: archiveInvalid ? 'var(--accent-red)' : 'var(--neutral-300)' }}
              />
              {isSafeUrl(source.url) && !source.archive_url && (
                <a
                  href={`https://web.archive.org/save/${source.url.trim()}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: 'inline-block', fontSize: '0.8125rem', marginTop: '0.25rem', color: 'var(--primary-blue)' }}
                >
                  Save a copy on the Wayback Machine ↗
                </a>
              )}
            </div>
            </div>
          </div>
        );
      })}

      <button
        type="button"
        onClick={add}
        style={{ ...buttonStyle, padding: '0.5rem 1rem', fontSize: '0.875rem' }}
      >
        + Add source
      </button>
    </fieldset>
  );
}
