import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import type { Tag } from '@/types';

interface TagSelectorProps {
  selectedTagIds: number[];
  onChange: (tagIds: number[]) => void;
}

/**
 * Editor field for an article's tags: every tag is a chip; click to add or
 * remove it. Tags themselves are created and renamed on /admin/tags.
 */
export default function TagSelector({ selectedTagIds, onChange }: TagSelectorProps) {
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    supabase
      .from('tags')
      .select('*')
      .order('name', { ascending: true })
      .then(({ data, error }) => {
        if (error) {
          console.error('Error loading tags:', error);
          setLoadError(true);
        } else {
          setTags((data as Tag[]) ?? []);
        }
        setLoading(false);
      });
  }, []);

  const toggle = (tagId: number) => {
    onChange(
      selectedTagIds.includes(tagId)
        ? selectedTagIds.filter((id) => id !== tagId)
        : [...selectedTagIds, tagId]
    );
  };

  const needle = filter.trim().toLowerCase();
  const shown = needle ? tags.filter((tag) => tag.name.toLowerCase().includes(needle)) : tags;

  return (
    <fieldset style={{ border: 'none', padding: 0, margin: 0, minWidth: 0 }}>
      <legend
        style={{
          display: 'block',
          marginBottom: '0.5rem',
          fontWeight: 600,
          color: 'var(--neutral-800)',
          fontSize: '0.875rem',
        }}
      >
        Tags
        {selectedTagIds.length > 0 && (
          <span style={{ fontWeight: 400, color: 'var(--neutral-500)' }}> ({selectedTagIds.length} selected)</span>
        )}
      </legend>
      <div style={{ fontSize: '0.8125rem', color: 'var(--neutral-600)', marginBottom: '0.625rem' }}>
        Click a tag to add it to this article; click again to remove it. Tags are shown at the end of the
        article and link to a page of everything with that tag.{' '}
        <Link href="/admin/tags" target="_blank" style={{ color: 'var(--primary-blue)' }}>
          Create or rename tags ↗
        </Link>
      </div>

      {loading && <div style={{ color: 'var(--neutral-500)', fontSize: '0.875rem' }}>Loading tags…</div>}
      {loadError && (
        <div style={{ color: 'var(--accent-red)', fontSize: '0.875rem' }}>Couldn&apos;t load tags. Reload to try again.</div>
      )}
      {!loading && !loadError && tags.length === 0 && (
        <div style={{ color: 'var(--neutral-500)', fontSize: '0.875rem' }}>
          No tags yet. Add some on the Tags page first.
        </div>
      )}

      {tags.length > 12 && (
        <input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter tags…"
          aria-label="Filter tags"
          style={{
            width: '100%',
            maxWidth: '20rem',
            padding: '0.5rem 0.75rem',
            fontSize: '0.875rem',
            border: '1px solid var(--neutral-300)',
            borderRadius: '6px',
            marginBottom: '0.625rem',
          }}
        />
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        {shown.map((tag) => {
          const selected = selectedTagIds.includes(tag.id);
          const color = tag.color || 'var(--primary-blue)';
          return (
            <button
              key={tag.id}
              type="button"
              onClick={() => toggle(tag.id)}
              aria-pressed={selected}
              title={tag.description || undefined}
              style={{
                padding: '0.375rem 0.75rem',
                fontSize: '0.8125rem',
                fontWeight: selected ? 600 : 400,
                borderRadius: '999px',
                border: `1px solid ${selected ? color : 'var(--neutral-300)'}`,
                backgroundColor: selected ? color : 'var(--white)',
                color: selected ? 'var(--white)' : 'var(--neutral-700)',
                cursor: 'pointer',
              }}
            >
              {selected ? '✓ ' : '+ '}
              {tag.name}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Replaces an article's tags with `tagIds`. Returns false if saving failed. */
export async function saveArticleTags(articleId: number, tagIds: number[]): Promise<boolean> {
  const { error: deleteError } = await supabase.from('article_tags').delete().eq('article_id', articleId);
  if (deleteError) {
    console.error('Error clearing article tags:', deleteError);
    return false;
  }
  if (tagIds.length === 0) return true;

  const { error: insertError } = await supabase
    .from('article_tags')
    .insert(tagIds.map((tagId) => ({ article_id: articleId, tag_id: tagId })) as never);
  if (insertError) {
    console.error('Error saving article tags:', insertError);
    return false;
  }
  return true;
}
