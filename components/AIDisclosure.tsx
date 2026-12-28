/**
 * Collapsed "How AI was used" section at the end of an article.
 * The disclosure is plain text; blank lines separate paragraphs.
 * Renders nothing when the article has no disclosure.
 */
export default function AIDisclosure({ text }: { text: string | null | undefined }) {
  const paragraphs = (text || '')
    .split(/\n\s*\n/)
    .map(p => p.trim())
    .filter(Boolean);

  if (paragraphs.length === 0) return null;

  return (
    <details className="ai-disclosure">
      <summary className="ai-disclosure__summary">How AI was used in this article</summary>
      <div className="ai-disclosure__body">
        {paragraphs.map((paragraph, i) => (
          <p key={i}>{paragraph}</p>
        ))}
      </div>
    </details>
  );
}
