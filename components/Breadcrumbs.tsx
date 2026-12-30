import Link from 'next/link';
import Head from 'next/head';
import { serializeJsonLd } from '@/lib/jsonLd';

interface BreadcrumbItem {
    label: string;
    href?: string;
}

interface BreadcrumbsProps {
    items: BreadcrumbItem[];
}

export default function Breadcrumbs({ items }: BreadcrumbsProps) {
    // Build schema.org BreadcrumbList structured data
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.label,
            ...(item.href ? { item: `https://blog.ryanlongo.net${item.href}` } : {}),
        })),
    };

    return (
        <>
            <Head>
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
                />
            </Head>
            <nav className="breadcrumbs" aria-label="Breadcrumb">
                <ol className="breadcrumbs__list">
                    {items.map((item, index) => {
                        const isLast = index === items.length - 1;

                        return (
                            <li key={index} className="breadcrumbs__item">
                                {isLast || !item.href ? (
                                    <span className="breadcrumbs__current" aria-current="page">
                                        {item.label}
                                    </span>
                                ) : (
                                    <Link href={item.href} className="breadcrumbs__link">
                                        {item.label}
                                    </Link>
                                )}
                                {!isLast && (
                                    <span className="breadcrumbs__separator" aria-hidden="true">
                                        /
                                    </span>
                                )}
                            </li>
                        );
                    })}
                </ol>
            </nav>
        </>
    );
}
