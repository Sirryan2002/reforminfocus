import { Mark, mergeAttributes } from '@tiptap/core';

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    note: {
      /** Attach a note to the selected text, or change the note under the cursor. */
      setNote: (note: string) => ReturnType;
      /** Remove the note under the cursor. */
      unsetNote: () => ReturnType;
    };
  }
}

/**
 * An aside attached to a phrase, shown on the article as a * the reader can
 * tap to open (components/ArticleNote.tsx). Saved in the article HTML as
 *   <span data-note="It's worth keeping in mind...">a recent MEA survey</span>
 */
const NoteMark = Mark.create({
  name: 'note',

  // Higher than Link (1000) so the note wraps bold, links etc. inside it,
  // instead of being split into several spans (each of which would get a *).
  priority: 1001,

  // Typing at the end of a noted phrase shouldn't extend the note.
  inclusive: false,

  addAttributes() {
    return {
      note: {
        default: null,
        parseHTML: (element) => element.getAttribute('data-note'),
        renderHTML: (attributes) => (attributes.note ? { 'data-note': attributes.note } : {}),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'span[data-note]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['span', mergeAttributes(HTMLAttributes), 0];
  },

  addCommands() {
    return {
      setNote:
        (note) =>
        ({ chain }) =>
          chain().extendMarkRange('note').setMark(this.name, { note }).run(),
      unsetNote:
        () =>
        ({ chain }) =>
          chain().extendMarkRange('note').unsetMark(this.name).run(),
    };
  },
});

export default NoteMark;
