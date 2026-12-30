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

/**
 * Builds an Interweave transform that adds anchor IDs and links to headings,
 * and turns noted phrases into <ArticleNote>.
 * Each article render gets its own counter so duplicate headings become
 * "intro", "intro-2", ... (like Wikipedia) without sharing state between requests.
 */
function makeHeadingTransform() {
  const headingIdCounts: Record<string, number> = {};

  return function transformHeadings(node: HTMLElement, children: InterweaveNode[]): React.ReactNode {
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

    // Get the text content for generating the ID
    const textContent = node.textContent || '';
    let headingId = generateHeadingId(textContent);

    // Handle duplicate IDs (append number like Wikipedia)
    if (headingIdCounts[headingId]) {
        headingIdCounts[headingId]++;
        headingId = `${headingId}-${headingIdCounts[headingId]}`;
    } else {
        headingIdCounts[headingId] = 1;
    }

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
  };
}

export const ArticleBody = ({ articleContent }: { articleContent: string }) => {
    return (
        <article className='ArticleBody'>
            <Interweave
                content={articleContent}
                transform={makeHeadingTransform()}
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
