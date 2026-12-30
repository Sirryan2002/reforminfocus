import { cleanCorrections, formatCorrectionDate } from '@/lib/articleSources';

interface ArticleCorrectionsProps {
  corrections: unknown;
}

/** Dated correction notes, shown right after the article text. */
export default function ArticleCorrections({ corrections }: ArticleCorrectionsProps) {
  const list = cleanCorrections(corrections);
  if (list.length === 0) return null;

  return (
    <aside className="article-corrections" aria-label="Corrections">
      {list.map((correction, index) => (
        <p key={index} className="article-corrections__item">
          <strong>
            Correction
            {correction.date && <>, {formatCorrectionDate(correction.date)}</>}:
          </strong>{' '}
          {correction.text}
        </p>
      ))}
    </aside>
  );
}
