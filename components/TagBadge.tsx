import Link from 'next/link';
import type { Tag } from '@/types';

interface TagBadgeProps {
    tag: Tag;
    size?: 'small' | 'medium';
}

export function TagBadge({ tag, size = 'small' }: TagBadgeProps) {
    return (
        <Link
            href={`/tags/${tag.slug}`}
            className={`tag-badge tag-badge--${size}`}
            style={{
                backgroundColor: tag.color || undefined,
                color: tag.color ? 'var(--white)' : undefined,
            }}
        >
            {tag.name}
        </Link>
    );
}

interface ArticleTagsProps {
    tags: Tag[];
}

export default function ArticleTags({ tags }: ArticleTagsProps) {
    if (!tags || tags.length === 0) return null;

    return (
        <footer className="article-tags" role="contentinfo" aria-label="Article tags">
            <span className="article-tags__label">Tagged:</span>
            <div className="article-tags__list">
                {tags.map((tag) => (
                    <TagBadge key={tag.id} tag={tag} />
                ))}
            </div>
        </footer>
    );
}
