import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/markets';
import { AUTHOR, guideBySlug } from './co';

/** Metadata común de las guías de Colombia. */
export function guideMetadata(market: string, slug: string): Metadata {
    if (market !== 'co') return {};
    const g = guideBySlug(slug);
    const path = `/co/${slug}`;
    return {
        metadataBase: new URL(SITE_URL),
        title: g.title,
        description: g.description,
        alternates: { canonical: path },
        authors: [{ name: AUTHOR.name, url: AUTHOR.url }],
        openGraph: { title: g.title, description: g.description, url: path, locale: 'es_CO', type: 'article', modifiedTime: g.updated },
        icons: { icon: '/favicon.png' },
    };
}

export const coOnlyParams = () => [{ market: 'co' }];
