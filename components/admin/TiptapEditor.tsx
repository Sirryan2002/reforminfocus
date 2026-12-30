import { useEditor, useEditorState, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import FigureImage from '@/lib/figureImage';
import NoteMark from '@/lib/noteMark';
import Placeholder from '@tiptap/extension-placeholder';
import { CharacterCount } from '@tiptap/extensions';
import { useCallback, useRef } from 'react';
import { supabase } from '@/lib/supabase';

interface TiptapEditorProps {
  content: string;
  onChange: (html: string) => void;
}

// Toolbar button. Defined outside the editor so React doesn't recreate it each render.
const MenuButton = ({ onClick, active, disabled, title, children }: {
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  title: string;
  children: React.ReactNode;
}) => (
  <button
    onClick={onClick}
    disabled={disabled}
    title={title}
    type="button"
    style={{
      padding: '0.5rem 0.75rem',
      backgroundColor: active ? 'var(--primary-blue)' : 'var(--white)',
      color: active ? 'var(--white)' : 'var(--neutral-700)',
      border: '1px solid var(--neutral-300)',
      cursor: disabled ? 'not-allowed' : 'pointer',
      fontWeight: active ? '600' : 'normal',
      opacity: disabled ? 0.5 : 1,
      fontSize: '0.875rem',
      transition: 'all 0.2s',
    }}
  >
    {children}
  </button>
);

export default function TiptapEditor({ content, onChange }: TiptapEditorProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      // StarterKit already includes Link (Tiptap 3), so it's configured here
      // instead of being registered a second time.
      StarterKit.configure({
        link: {
          openOnClick: false,
          HTMLAttributes: {
            class: 'editor-link',
          },
        },
      }),
      NoteMark,
      FigureImage.configure({
        HTMLAttributes: {
          class: 'editor-image',
        },
      }),
      Placeholder.configure({
        placeholder: 'Start writing your article content here...',
      }),
      CharacterCount,
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  // Word and character counts, recomputed as the document changes.
  const counts = useEditorState({
    editor,
    selector: ({ editor }) => ({
      words: editor?.storage.characterCount.words() ?? 0,
      characters: editor?.storage.characterCount.characters() ?? 0,
    }),
  });

  // Attach an aside to the selected words; readers see a * they can tap to read it.
  const editNote = useCallback(() => {
    if (!editor) return;
    const inNote = editor.isActive('note');
    if (editor.state.selection.empty && !inNote) {
      window.alert('Select the words the note is about first, then press Note.');
      return;
    }

    const current = editor.getAttributes('note').note || '';
    const text = window.prompt(
      'Note shown when readers tap the * after the selected words. Leave empty to remove it.',
      current
    );
    if (text === null) return;

    if (text.trim()) {
      editor.chain().focus().setNote(text.trim()).run();
    } else if (inNote) {
      editor.chain().focus().unsetNote().run();
    }
  }, [editor]);

  const addLink = useCallback(() => {
    if (!editor) return;

    const previousUrl = editor.getAttributes('link').href;
    const url = window.prompt('Enter URL:', previousUrl || 'https://');

    // cancelled
    if (url === null) {
      return;
    }

    // empty
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }

    // update link
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  }, [editor]);

  const removeLink = useCallback(() => {
    if (!editor) return;
    editor.chain().focus().unsetLink().run();
  }, [editor]);

  // Caption and alt text for the selected image (click an image to select it).
  const editImageText = useCallback((field: 'caption' | 'alt') => {
    if (!editor) return;
    if (!editor.isActive('image')) {
      window.alert('Click an image in the article first, then use this button.');
      return;
    }

    const current = editor.getAttributes('image')[field] || '';
    const text = window.prompt(
      field === 'caption'
        ? 'Caption shown under the image. For charts, give the source, e.g. "Source: CEPI enrollment data, 2019–2025." Leave empty to remove it.'
        : 'Alt text: describe the image for readers who can\'t see it. For a chart, state what it shows, e.g. "Line chart: statewide enrollment fell 8% from 2019 to 2025."',
      current
    );
    if (text === null) return;

    editor.chain().focus().updateAttributes('image', { [field]: text.trim() || null }).run();
  }, [editor]);

  const addImageFromUrl = useCallback(() => {
    if (!editor) return;

    const url = window.prompt('Enter image URL:', 'https://');

    if (url === null || url === '') {
      return;
    }

    editor.chain().focus().setImage({ src: url }).run();
  }, [editor]);

  const uploadImage = useCallback(async (file: File) => {
    if (!editor) return;

    try {
      // Generate unique filename
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const randomString = Math.random().toString(36).substring(2, 8);
      const fileExt = file.name.split('.').pop();
      const fileName = `${timestamp}-${randomString}.${fileExt}`;
      const filePath = `uploads/${fileName}`;

      // Upload to Supabase
      const { data, error } = await supabase.storage
        .from('article-images')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (error) throw error;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('article-images')
        .getPublicUrl(filePath);

      // Insert image into editor
      editor.chain().focus().setImage({ src: urlData.publicUrl }).run();
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload image. Please try again.');
    }
  }, [editor]);

  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
      }

      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        alert('Image too large. Maximum size is 5MB. Please compress your image first.');
        return;
      }

      uploadImage(file);
    }
    // Reset input
    if (event.target) {
      event.target.value = '';
    }
  }, [uploadImage]);

  const addImageFromFile = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  if (!editor) {
    return null;
  }

  return (
    // No overflow: hidden here: it would stop the toolbar from sticking.
    <div style={{ border: '1px solid var(--neutral-300)', borderRadius: '6px' }}>
      {/* Toolbar: stays at the top of the window while you scroll through a long article */}
      <div style={{
        position: 'sticky',
        top: 0,
        zIndex: 10,
        borderRadius: '6px 6px 0 0',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)',
        padding: '0.5rem',
        backgroundColor: 'var(--neutral-50)',
        borderBottom: '1px solid var(--neutral-300)',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '0.25rem'
      }}>
        <MenuButton
          onClick={() => editor.chain().focus().toggleBold().run()}
          active={editor.isActive('bold')}
          disabled={!editor.can().chain().focus().toggleBold().run()}
          title="Bold (Ctrl+B)"
        >
          <strong>B</strong>
        </MenuButton>
        <MenuButton
          onClick={() => editor.chain().focus().toggleItalic().run()}
          active={editor.isActive('italic')}
          disabled={!editor.can().chain().focus().toggleItalic().run()}
          title="Italic (Ctrl+I)"
        >
          <em>I</em>
        </MenuButton>
        <MenuButton
          onClick={() => editor.chain().focus().toggleStrike().run()}
          active={editor.isActive('strike')}
          disabled={!editor.can().chain().focus().toggleStrike().run()}
          title="Strikethrough"
        >
          <s>S</s>
        </MenuButton>

        <div style={{ width: '1px', backgroundColor: 'var(--neutral-300)', margin: '0 0.25rem' }} />

        <MenuButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          active={editor.isActive('heading', { level: 1 })}
          title="Heading 1"
        >
          H1
        </MenuButton>
        <MenuButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          active={editor.isActive('heading', { level: 2 })}
          title="Heading 2"
        >
          H2
        </MenuButton>
        <MenuButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          active={editor.isActive('heading', { level: 3 })}
          title="Heading 3"
        >
          H3
        </MenuButton>

        <div style={{ width: '1px', backgroundColor: 'var(--neutral-300)', margin: '0 0.25rem' }} />

        <MenuButton
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          active={editor.isActive('bulletList')}
          title="Bullet List"
        >
          • List
        </MenuButton>
        <MenuButton
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          active={editor.isActive('orderedList')}
          title="Ordered List"
        >
          1. List
        </MenuButton>

        <div style={{ width: '1px', backgroundColor: 'var(--neutral-300)', margin: '0 0.25rem' }} />

        <MenuButton
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          active={editor.isActive('blockquote')}
          title="Quote"
        >
          &quot;Quote&quot;
        </MenuButton>
        <MenuButton
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          active={editor.isActive('codeBlock')}
          title="Code Block"
        >
          {'</>'}
        </MenuButton>
        <MenuButton
          onClick={() => editor.chain().focus().toggleCode().run()}
          active={editor.isActive('code')}
          title="Inline Code"
        >
          {'<code>'}
        </MenuButton>

        <div style={{ width: '1px', backgroundColor: 'var(--neutral-300)', margin: '0 0.25rem' }} />

        <MenuButton
          onClick={addLink}
          active={editor.isActive('link')}
          title="Add/Edit Link"
        >
          🔗 Link
        </MenuButton>
        {editor.isActive('link') && (
          <MenuButton
            onClick={removeLink}
            active={false}
            title="Remove Link"
          >
            🚫 Unlink
          </MenuButton>
        )}
        <MenuButton
          onClick={editNote}
          active={editor.isActive('note')}
          title="Add or edit a note on the selected words (readers tap a * to read it)"
        >
          * Note
        </MenuButton>
        <MenuButton
          onClick={addImageFromFile}
          active={false}
          title="Upload Image (from file)"
        >
          📤 Upload
        </MenuButton>
        <MenuButton
          onClick={addImageFromUrl}
          active={false}
          title="Insert Image (from URL)"
        >
          🖼️ URL
        </MenuButton>
        <MenuButton
          onClick={() => editImageText('caption')}
          active={false}
          title="Add or edit the selected image's caption (use it for a chart's source line)"
        >
          Caption
        </MenuButton>
        <MenuButton
          onClick={() => editImageText('alt')}
          active={false}
          title="Add or edit the selected image's alt text"
        >
          Alt text
        </MenuButton>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleFileSelect}
          style={{ display: 'none' }}
        />

        <div style={{ width: '1px', backgroundColor: 'var(--neutral-300)', margin: '0 0.25rem' }} />

        <MenuButton
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          active={false}
          title="Horizontal Rule"
        >
          ―
        </MenuButton>

        <div style={{ width: '1px', backgroundColor: 'var(--neutral-300)', margin: '0 0.25rem' }} />

        <MenuButton
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().chain().focus().undo().run()}
          title="Undo (Ctrl+Z)"
        >
          ↶ Undo
        </MenuButton>
        <MenuButton
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().chain().focus().redo().run()}
          title="Redo (Ctrl+Shift+Z)"
        >
          ↷ Redo
        </MenuButton>
      </div>

      {/* Editor Content */}
      <EditorContent
        editor={editor}
        style={{
          backgroundColor: 'var(--white)',
          minHeight: '400px'
        }}
      />

      {/* Status Bar */}
      <div style={{
        padding: '0.5rem 1rem',
        backgroundColor: 'var(--neutral-50)',
        borderTop: '1px solid var(--neutral-300)',
        fontSize: '0.75rem',
        color: 'var(--neutral-600)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          {(counts?.words ?? 0).toLocaleString()} words • {(counts?.characters ?? 0).toLocaleString()} characters
        </div>
        {editor.isActive('link') && (
          <div style={{ color: 'var(--primary-blue)', fontSize: '0.75rem' }}>
            Link active - Click &quot;Unlink&quot; to remove or &quot;Link&quot; to edit
          </div>
        )}
      </div>
    </div>
  );
}
