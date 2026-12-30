import { cleanSources, isSafeUrl } from '@/lib/articleSources';

interface ArticleSourcesProps {
  sources: unknown;
}

/** Numbered "Sources" list at the end of an article. Renders nothing when there are none. */
export default function ArticleSources({ sources }: ArticleSourcesProps) {
  const list = cleanSources(sources);
  if (list.length === 0) return null;

  return (
    <section className="article-sources" aria-labelledby="sources">
      <h2 id="sources" className="article-sources__heading">Sources</h2>
      <ol className="article-sources__list">
        {list.map((source, index) => {
          const title = source.title || source.url;
          return (
            <li key={index} id={`source-${index + 1}`}>
              {isSafeUrl(source.url) ? (
                <a href={source.url}>{title}</a>
              ) : (
                <span>{title}</span>
              )}
              {source.publisher && <>. {source.publisher}</>}
              {source.date && <>, {source.date}</>}
              .
              {isSafeUrl(source.archive_url) && (
                <>
                  {' '}
                  <a href={source.archive_url} className="article-sources__archive">
                    Archived copy
                  </a>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
