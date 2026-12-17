import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { ArticleCardData } from '@/types';

interface RelatedArticlesProps {
    articleId: number;
}

export default function RelatedArticles({ articleId }: RelatedArticlesProps) {
    const [articles, setArticles] = useState<ArticleCardData[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRelated = async () => {
            try {
                const res = await fetch('/api/getRelatedArticles', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ articleId, limit: 4 }),
                });
                if (res.ok) {
                    const { data } = await res.json();
                    setArticles(data || []);
                }
            } catch (err) {
                console.error('Failed to fetch related articles:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchRelated();
    }, [articleId]);

    if (loading) return null;
    if (articles.length === 0) return null;

    const formatDate = (dateString: string | null) => {
        if (!dateString) return '';
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    return (
        <aside className="related-articles" aria-label="Related articles">
            <h2 className="related-articles__heading">Related Stories</h2>
            <div className="related-articles__grid">
                {articles.map((article) => {
                    const articleUrl = article.slug
                        ? `/articles/${article.slug}`
                        : `/article/${article.id}`;

                    return (
                        <article key={article.id} className="related-articles__card">
                            <Link href={articleUrl} className="related-articles__link">
                                {article.featured_image_url && (
                                    <div className="related-articles__image">
                                        <img
                                            src={article.featured_image_url}
                                            alt=""
                                            loading="lazy"
                                        />
                                    </div>
                                )}
                                <div className="related-articles__content">
                                    {article.article_type && (
                                        <span className="related-articles__type">
                                            {article.article_type}
                                        </span>
                                    )}
                                    <h3 className="related-articles__title">
                                        {article.title}
                                    </h3>
                                    <div className="related-articles__meta">
                                        {article.published_at && (
                                            <time dateTime={article.published_at}>
                                                {formatDate(article.published_at)}
                                            </time>
                                        )}
                                        {article.read_time_minutes && (
                                            <span>{article.read_time_minutes} min read</span>
                                        )}
                                    </div>
                                </div>
                            </Link>
                        </article>
                    );
                })}
            </div>
        </aside>
    );
}
