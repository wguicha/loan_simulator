import type { Metadata } from 'next';
import { MARKETS, SITE_URL, type MarketId } from '@/lib/markets';
import { AUTHOR } from './co';
import { findGuide } from './registry';

/** Metadata común de las guías. Devuelve vacío si la guía no existe en ese mercado. */
export function guideMetadata(market: string, slug: string): Metadata {
    const g = findGuide(market, slug);
    if (!g) return {};
    const path = `/${market}/${slug}`;
    return {
        metadataBase: new URL(SITE_URL),
        title: g.title,
        description: g.description,
        alternates: { canonical: path },
        authors: [{ name: AUTHOR.name, url: AUTHOR.url }],
        openGraph: {
            title: g.title,
            description: g.description,
            url: path,
            locale: MARKETS[market as MarketId].locale.replace('-', '_'),
            type: 'article',
            modifiedTime: g.updated,
        },
        icons: { icon: '/favicon.png' },
    };
}

export const coOnlyParams = () => [{ market: 'co' }];
export const ptOnlyParams = () => [{ market: 'pt' }];
export const esOnlyParams = () => [{ market: 'es' }];
