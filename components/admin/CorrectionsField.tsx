import type { CSSProperties } from 'react';
import { emptyCorrection, type ArticleCorrection } from '@/lib/articleSources';

interface CorrectionsFieldProps {
  value: ArticleCorrection[];
  onChange: (corrections: ArticleCorrection[]) => void;
}

const buttonStyle: CSSProperties = {
  padding: '0.375rem 0.75rem',
  fontSize: '0.8125rem',
  border: '1px solid var(--neutral-300)',
  borderRadius: '4px',
  backgroundColor: 'var(--white)',
  color: 'var(--neutral-700)',
  cursor: 'pointer',
};

/** Editor field for dated correction notes shown after the article text. */
export default function CorrectionsField({ value, onChange }: CorrectionsFieldProps) {
  const update = (index: number, field: keyof ArticleCorrection, text: string) => {
    onChange(value.map((c, i) => (i === index ? { ...c, [field]: text } : c)));
  };

  const remove = (index: number) => {
    if (value[index].text && !confirm('Remove this correction?')) return;
    onChange(value.filter((_, i) => i !== index));
  };

  return (
    // minWidth 0: a fieldset is otherwise as wide as its longest unbreakable
    // line (a long link), which pushed the editor past the page frame.
    <fieldset style={{ border: 'none', padding: 0, margin: 0, minWidth: 0 }}>
      <legend style={{ fontWeight: 600, color: 'var(--neutral-800)', marginBottom: '0.5rem' }}>
        Corrections
      </legend>
      <div style={{ fontSize: '0.875rem', color: 'var(--neutral-600)', marginBottom: '0.75rem' }}>
        When you fix a factual error after publishing, fix the text and add a dated note saying
        what changed, e.g. &ldquo;An earlier version said the foundation allowance rose by $241.
        It rose by $214.&rdquo;
      </div>

      {value.map((correction, index) => (
        <div
          key={index}
          style={{
            display: 'grid',
            gridTemplateColumns: '170px 1fr auto',
            gap: '0.625rem',
            alignItems: 'start',
            marginBottom: '0.75rem',
          }}
        >
          <input
            type="date"
            aria-label={`Correction ${index + 1} date`}
            value={correction.date}
            onChange={(e) => update(index, 'date', e.target.value)}
            style={{
              padding: '0.625rem',
              fontSize: '0.9375rem',
              border: '1px solid var(--neutral-300)',
              borderRadius: '6px',
              fontFamily: 'inherit',
            }}
          />
          <textarea
            aria-label={`Correction ${index + 1} text`}
            value={correction.text}
            onChange={(e) => update(index, 'text', e.target.value)}
            rows={2}
            placeholder="What was wrong, and what it says now"
            style={{
              width: '100%',
              padding: '0.625rem 0.75rem',
              fontSize: '0.9375rem',
              border: '1px solid var(--neutral-300)',
              borderRadius: '6px',
              fontFamily: 'inherit',
              resize: 'vertical',
            }}
          />
          <button type="button" onClick={() => remove(index)} style={{ ...buttonStyle, color: 'var(--accent-red)' }}>
            Remove
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={() => onChange([...value, emptyCorrection()])}
        style={{ ...buttonStyle, padding: '0.5rem 1rem', fontSize: '0.875rem' }}
      >
        + Add correction
      </button>
    </fieldset>
  );
}
