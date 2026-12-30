import Image from '@tiptap/extension-image';
import { mergeAttributes } from '@tiptap/core';

/**
 * Tiptap's Image with an optional caption. With a caption it's saved as
 *   <figure class="article-figure"><img ...><figcaption>caption</figcaption></figure>
 * and without one as a plain <img>, exactly as before. Use the caption for a
 * chart's source line, e.g. "Source: CEPI enrollment data, 2019–2025."
 */
const FigureImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      caption: {
        default: null,
        // The caption is rendered as a <figcaption>, not as an attribute on <img>.
        parseHTML: () => null,
        renderHTML: () => ({}),
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'figure',
        getAttrs: (element) => {
          const img = (element as HTMLElement).querySelector('img');
          if (!img?.getAttribute('src')) return false;
          return {
            src: img.getAttribute('src'),
            alt: img.getAttribute('alt'),
            title: img.getAttribute('title'),
            caption: (element as HTMLElement).querySelector('figcaption')?.textContent?.trim() || null,
          };
        },
      },
      ...(this.parent?.() ?? []),
    ];
  },

  renderHTML({ node, HTMLAttributes }) {
    const img = ['img', mergeAttributes(this.options.HTMLAttributes, HTMLAttributes)] as const;
    const caption = node.attrs.caption as string | null;
    if (!caption) return img;
    return ['figure', { class: 'article-figure' }, img, ['figcaption', caption]];
  },
});

export default FigureImage;
