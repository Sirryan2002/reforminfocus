import type { NextApiRequest, NextApiResponse } from 'next';
import { supabase } from '@/lib/supabase';
import type { Article } from '@/types';

type ArticleCard = Pick<Article, 'id' | 'title' | 'slug' | 'excerpt' | 'published_at' | 'read_time_minutes' | 'article_type' | 'featured_image_url'>;

function pickCardFields(article: Article): ArticleCard {
    return {
        id: article.id,
        title: article.title,
        slug: article.slug,
        excerpt: article.excerpt,
        published_at: article.published_at,
        read_time_minutes: article.read_time_minutes,
        article_type: article.article_type,
        featured_image_url: article.featured_image_url,
    };
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { articleId: rawId, limit: rawLimit = 4 } = req.body ?? {};
    const articleId = Number(rawId);
    // Capped so a caller can't ask for every article at once.
    const limit = Math.min(Math.max(Math.trunc(Number(rawLimit)) || 4, 1), 12);

    if (!Number.isInteger(articleId) || articleId <= 0) {
        return res.status(400).json({ error: 'articleId is required' });
    }

    try {
        // Step 1: Get tags for the current article
        // Note: Junction tables need explicit casting due to Supabase TS typing
        const { data: rawTags, error: tagsError } = await supabase
            .from('article_tags')
            .select('*')
            .eq('article_id', articleId);

        if (tagsError) {
            console.error('Error fetching article tags:', tagsError);
            return res.status(500).json({ error: 'Failed to fetch article tags' });
        }

        const currentTags = rawTags as Array<{ article_id: number; tag_id: number }> | null;
        const tagIds = currentTags?.map(t => t.tag_id) || [];

        if (tagIds.length === 0) {
            // No tags — fall back to recent articles
            const { data: rawRecent, error: recentError } = await supabase
                .from('articles')
                .select('*')
                .eq('published', true)
                .neq('id', articleId)
                .order('published_at', { ascending: false })
                .limit(limit);

            if (recentError) {
                return res.status(500).json({ error: 'Failed to fetch articles' });
            }

            return res.status(200).json({
                data: ((rawRecent || []) as Article[]).map(pickCardFields)
            });
        }

        // Step 2: Find other articles that share tags with the current article
        const { data: rawRelated, error: relatedError } = await supabase
            .from('article_tags')
            .select('*')
            .in('tag_id', tagIds)
            .neq('article_id', articleId);

        if (relatedError) {
            return res.status(500).json({ error: 'Failed to find related articles' });
        }

        const relatedRows = rawRelated as Array<{ article_id: number; tag_id: number }> | null;

        // Step 3: Score articles by number of shared tags
        const scoreCounts: Record<number, number> = {};
        for (const row of relatedRows || []) {
            scoreCounts[row.article_id] = (scoreCounts[row.article_id] || 0) + 1;
        }

        // Sort by score descending, take top N
        const topArticleIds = Object.entries(scoreCounts)
            .sort(([, a], [, b]) => b - a)
            .slice(0, limit)
            .map(([id]) => Number(id));

        if (topArticleIds.length === 0) {
            // No related articles — fall back to recent
            const { data: rawRecent2 } = await supabase
                .from('articles')
                .select('*')
                .eq('published', true)
                .neq('id', articleId)
                .order('published_at', { ascending: false })
                .limit(limit);

            return res.status(200).json({
                data: ((rawRecent2 || []) as Article[]).map(pickCardFields)
            });
        }

        // Step 4: Fetch the full article data for the top related articles
        const { data: rawArticles, error: fetchError } = await supabase
            .from('articles')
            .select('*')
            .in('id', topArticleIds)
            .eq('published', true);

        if (fetchError) {
            return res.status(500).json({ error: 'Failed to fetch related articles' });
        }

        const relatedArticles = (rawArticles || []) as Article[];

        // Re-sort by the score order
        const sorted = relatedArticles.sort((a, b) => {
            return (scoreCounts[b.id] || 0) - (scoreCounts[a.id] || 0);
        });

        return res.status(200).json({ data: sorted.map(pickCardFields) });
    } catch (err) {
        console.error('Error in getRelatedArticles:', err);
        return res.status(500).json({ error: 'Internal server error' });
    }
}
