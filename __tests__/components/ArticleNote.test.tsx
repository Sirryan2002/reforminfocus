import { render, screen, fireEvent } from '@testing-library/react';
import { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import { ArticleBody } from '@/components/article';
import NoteMark from '@/lib/noteMark';

const NOTE = "It's worth keeping in mind that the MEA is a teachers' union.";

describe('note mark in the editor', () => {
  const makeEditor = (content: string) =>
    new Editor({ extensions: [StarterKit, NoteMark], content });

  it('saves a note on the selected words and reads it back', () => {
    const editor = makeEditor('<p>A recent MEA survey found this.</p>');
    // "MEA survey" is characters 10-20 (position 1 is the start of the paragraph text).
    editor.chain().setTextSelection({ from: 10, to: 20 }).setNote(NOTE).run();

    const html = editor.getHTML();
    expect(html).toContain('<span data-note="It\'s worth keeping in mind that the MEA is a teachers\' union.">MEA survey</span>');
    editor.destroy();

    const reopened = makeEditor(html);
    expect(reopened.getHTML()).toBe(html);
    reopened.destroy();
  });

  it('keeps one note span around partly bold text', () => {
    const editor = makeEditor('<p>a <strong>recent</strong> MEA survey</p>');
    editor.chain().selectAll().setNote(NOTE).run();
    expect(editor.getHTML().match(/data-note=/g)).toHaveLength(1);
    editor.destroy();
  });

  it('removes a note', () => {
    const editor = makeEditor(`<p>A <span data-note="${NOTE}">survey</span>.</p>`);
    editor.chain().setTextSelection(5).unsetNote().run();
    expect(editor.getHTML()).not.toContain('data-note');
    editor.destroy();
  });
});

describe('ArticleNote on the article', () => {
  const renderArticle = () =>
    render(
      <ArticleBody
        articleContent={`<p>A recent <span data-note="${NOTE} <b>not html</b>">MEA survey</span> found this.</p>`}
      />
    );

  it('shows the phrase with a closed * button', () => {
    renderArticle();
    expect(screen.getByText('MEA survey')).toBeInTheDocument();
    const marker = screen.getByRole('button', { name: 'Show note' });
    expect(marker).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('note', { hidden: true })).not.toBeVisible();
  });

  it('opens on click, shows the note as plain text, and closes with Esc', () => {
    renderArticle();
    const marker = screen.getByRole('button', { name: 'Show note' });

    fireEvent.click(marker);
    const note = screen.getByRole('note');
    expect(marker).toHaveAttribute('aria-expanded', 'true');
    expect(note).toBeVisible();
    expect(note.textContent).toBe(`${NOTE} <b>not html</b>`);
    expect(note.querySelector('b')).toBeNull();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(marker).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes when tapping elsewhere', () => {
    renderArticle();
    fireEvent.click(screen.getByRole('button', { name: 'Show note' }));
    fireEvent.pointerDown(document.body);
    expect(screen.getByRole('button', { name: 'Show note' })).toHaveAttribute('aria-expanded', 'false');
  });
});
