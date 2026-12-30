import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

// useLayoutEffect warns during server rendering; the popover only opens in the browser anyway.
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

interface ArticleNoteProps {
  note: string;
  children: ReactNode;
}

/**
 * A phrase with an aside: the phrase, then a * that opens the note in a small
 * popover. Tap or click to open; tap outside or press Esc to close; mouse
 * users can also hover. The note is always rendered as text, never HTML.
 * When printing, the note appears in brackets instead (see article.css).
 */
export default function ArticleNote({ note, children }: ArticleNoteProps) {
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false); // opened by click/tap, so hovering away keeps it open
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const popoverRef = useRef<HTMLSpanElement>(null);
  const popoverId = useId();

  const close = () => {
    setOpen(false);
    setPinned(false);
  };

  // Close on a tap/click outside, or Esc.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  // Keep the popover on screen: nudge it sideways if it would run off an edge.
  useIsoLayoutEffect(() => {
    const el = popoverRef.current;
    if (!open || !el) return;
    el.style.setProperty('--note-shift', '0px');
    const rect = el.getBoundingClientRect();
    const margin = 12;
    let shift = 0;
    if (rect.right > window.innerWidth - margin) shift = window.innerWidth - margin - rect.right;
    if (rect.left + shift < margin) shift = margin - rect.left;
    el.style.setProperty('--note-shift', `${shift}px`);
  }, [open]);

  return (
    <span className="article-note">
      {children}
      <span
        ref={wrapperRef}
        className="article-note__anchor"
        onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(true)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && !pinned && setOpen(false)}
      >
        <button
          type="button"
          className="article-note__marker"
          aria-expanded={open}
          aria-controls={popoverId}
          aria-label="Show note"
          onClick={() => {
            if (open && pinned) {
              close();
            } else {
              setOpen(true);
              setPinned(true);
            }
          }}
        >
          *
        </button>
        <span
          ref={popoverRef}
          id={popoverId}
          role="note"
          className="article-note__popover"
          hidden={!open}
        >
          {note}
        </span>
      </span>
      <span className="article-note__print"> [{note}]</span>
    </span>
  );
}
