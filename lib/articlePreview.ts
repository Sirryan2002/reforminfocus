import type { ArticleCorrection, ArticleSource } from '@/lib/articleSources';

/**
 * Hands the editor's current, possibly unsaved, form to the preview page,
 * which opens in a new tab. Kept in localStorage on the admin's own browser.
 */
export type PreviewSnapshot = {
  title: string;
  excerpt: string;
  content: string;
  featured_image_url: string | null;
  author_name: string;
  author_ids: number[];
  tag_ids?: number[];
  ai_disclosure: string;
  sources: ArticleSource[];
  corrections: ArticleCorrection[];
};

const key = (id: string) => `article-preview:${id}`;

export function savePreviewSnapshot(id: string, snapshot: PreviewSnapshot): void {
  try {
    localStorage.setItem(key(id), JSON.stringify(snapshot));
  } catch {
    // Storage full or blocked: the preview falls back to the saved version.
  }
}

export function loadPreviewSnapshot(id: string): PreviewSnapshot | null {
  try {
    const raw = localStorage.getItem(key(id));
    return raw ? (JSON.parse(raw) as PreviewSnapshot) : null;
  } catch {
    return null;
  }
}

/** Opens the preview tab for an article (`id`) or an unsaved new one ('new'). */
export function openPreview(id: string, snapshot: PreviewSnapshot): void {
  savePreviewSnapshot(id, snapshot);
  window.open(`/admin/articles/${encodeURIComponent(id)}/preview?unsaved=1`, `preview-${id}`);
}
