import React, { JSX } from 'react';
import Image from 'next/image';
import { Interweave, Node as InterweaveNode } from 'interweave';
import type { Article } from '@/types';
import ArticleNote from '@/components/ArticleNote';

// Legacy type for backward compatibility
export type articleType = {
    id: number;
    title: string;
    slug: string;
    excerpt: string;
    content: string;
}

// Export the full Article type for new code
export type { Article };

/**
 * Generates a URL-friendly slug from heading text
 * Similar to Wikipedia's anchor generation
 */
function generateHeadingId(text: string): string {
    return text
        .toLowerCase()
        .trim()
        // Replace spaces with hyphens
        .replace(/\s+/g, '-')
        // Remove special characters except hyphens
        .replace(/[^a-z0-9\-]/g, '')
        // Remove consecutive hyphens
        .replace(/-+/g, '-')
        // Remove leading/trailing hyphens
        .replace(/^-|-$/g, '');
}

export default function Article({ children }: {
    children: React.ReactNode;
}): JSX.Element {
  return (
    <div className="ArticleContainer">
        {children}
    </div>
  );
}

//
// Article Header component
//
export const ArticleHeader = ({ title, subtitle }: { title: string, subtitle: string }): JSX.Element => {
  return (
    <header className='ArticleHeader'>
        <hgroup>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </hgroup>
    </header>
  );
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

function decodeEntities(text: string): string {
    return text.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, (match, code: string) => {
        if (code[0] === '#') {
            const n = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
            return Number.isFinite(n) ? String.fromCodePoint(n) : match;
        }
        return ENTITIES[code.toLowerCase()] ?? match;
    });
}

/**
 * Gives each heading in the article HTML a data-heading-id, numbering repeats
 * like Wikipedia ("intro", "intro-2"). Done on the HTML string, before
 * rendering, so the IDs are the same on the server and in the browser however
 * many times React renders (a counter inside the render was counted twice).
 */
export function addHeadingIds(html: string): string {
    const counts: Record<string, number> = {};
    return html.replace(/<h([1-6])(\s[^>]*)?>([\s\S]*?)<\/h\1>/gi, (_match, level: string, attrs: string | undefined, inner: string) => {
        const text = decodeEntities(inner.replace(/<[^>]*>/g, ''));
        let id = generateHeadingId(text) || 'section';
        if (counts[id]) {
            counts[id]++;
            id = `${id}-${counts[id]}`;
        } else {
            counts[id] = 1;
        }
        return `<h${level}${attrs ?? ''} data-heading-id="${id}">${inner}</h${level}>`;
    });
}

/**
 * Text of an element, gathered from its text nodes. On the server, Interweave
 * parses with interweave-ssr, whose elements leave textContent empty, so
 * reading node.textContent there would give blank heading IDs that don't
 * match the browser's.
 */
function nodeText(node: Node): string {
    if (node.nodeName === '#text') return node.textContent || '';
    return Array.from(node.childNodes || []).map(nodeText).join('');
}

/**
 * Interweave transform: adds anchor links to headings (their IDs come from
 * addHeadingIds) and turns noted phrases into <ArticleNote>. It keeps no state,
 * so rendering twice gives the same result.
 */
function transformNode(node: HTMLElement, children: InterweaveNode[]): React.ReactNode {
    const tagName = node.tagName.toLowerCase();

    // Phrases with a note become a * the reader can tap (see lib/noteMark.ts).
    const note = node.getAttribute('data-note');
    if (tagName === 'span' && note) {
        return (
            <ArticleNote note={note}>
                {children.filter((child): child is Exclude<InterweaveNode, null> => child !== null)}
            </ArticleNote>
        );
    }

    // Only process heading elements
    if (!['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(tagName)) {
        return undefined; // Let Interweave handle it normally
    }

    const textContent = nodeText(node);
    const headingId = node.getAttribute('data-heading-id') || generateHeadingId(textContent) || 'section';

    // Create the heading element with ID and anchor link
    const HeadingTag = tagName as keyof JSX.IntrinsicElements;

    // Filter out null values from children for proper React typing
    const validChildren = children.filter((child): child is Exclude<InterweaveNode, null> => child !== null);

    return (
        <HeadingTag id={headingId} className="heading-with-anchor">
            {validChildren}
            <a
                href={`#${headingId}`}
                className="heading-anchor-link"
                aria-label={`Link to section: ${textContent}`}
                title="Copy link to this section"
            >
                #
            </a>
        </HeadingTag>
    );
}

export const ArticleBody = ({ articleContent }: { articleContent: string }) => {
    return (
        <article className='ArticleBody'>
            <Interweave
                content={addHeadingIds(articleContent)}
                transform={transformNode}
            />
        </article>
    );
}


export const ArticleFigure = ({figureContent, altText} : {figureContent: string, altText: string}) => {
  return (
    <figure className='ArticleFigure'>
        <Image src={figureContent} alt={altText} width={600} height={400} />
    </figure>
  );
}
