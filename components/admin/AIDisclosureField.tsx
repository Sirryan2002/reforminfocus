import { AI_DISCLOSURE_TEMPLATES } from '@/lib/aiDisclosure';

interface AIDisclosureFieldProps {
  value: string;
  onChange: (value: string) => void;
}

/**
 * Editor field for an article's AI disclosure: pick a pre-written template,
 * then edit the text to describe exactly how AI was used.
 * Leave it empty to show no disclosure on the article.
 */
export default function AIDisclosureField({ value, onChange }: AIDisclosureFieldProps) {
  const applyTemplate = (templateId: string) => {
    const template = AI_DISCLOSURE_TEMPLATES.find(t => t.id === templateId);
    if (!template) return;
    if (value.trim() && value.trim() !== template.text &&
        !confirm('Replace the current AI disclosure with this template?')) {
      return;
    }
    onChange(template.text);
  };

  return (
    <div>
      <label
        htmlFor="ai_disclosure"
        style={{
          display: 'block',
          marginBottom: '0.5rem',
          fontWeight: '600',
          color: 'var(--neutral-800)'
        }}
      >
        AI Disclosure
      </label>
      <div style={{ fontSize: '0.875rem', color: 'var(--neutral-600)', marginBottom: '0.5rem' }}>
        Shown in a collapsed &ldquo;How AI was used&rdquo; section at the end of the article.
        Start from a template and edit it to match this article. Leave it empty to hide the section.
      </div>
      <select
        aria-label="Insert an AI disclosure template"
        value=""
        onChange={(e) => applyTemplate(e.target.value)}
        style={{
          width: '100%',
          padding: '0.75rem',
          fontSize: '1rem',
          border: '1px solid var(--neutral-300)',
          borderRadius: '6px',
          backgroundColor: 'var(--white)',
          cursor: 'pointer',
          marginBottom: '0.5rem'
        }}
      >
        <option value="" disabled>Insert a template&hellip;</option>
        {AI_DISCLOSURE_TEMPLATES.map(template => (
          <option key={template.id} value={template.id}>{template.label}</option>
        ))}
      </select>
      <textarea
        id="ai_disclosure"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Describe how AI was used in this article (blank lines separate paragraphs)"
        rows={5}
        style={{
          width: '100%',
          padding: '0.75rem',
          fontSize: '1rem',
          border: '1px solid var(--neutral-300)',
          borderRadius: '6px',
          fontFamily: 'inherit',
          resize: 'vertical'
        }}
      />
    </div>
  );
}
