import type { MetadataRoute } from 'next';
import { hreflangAlternates, MARKET_IDS, SITE_URL } from '@/lib/markets';
import coRatesData from '@/data/co-rates.json';

export default function sitemap(): MetadataRoute.Sitemap {
    const languages = Object.fromEntries(Object.entries(hreflangAlternates()).map(([lang, path]) => [lang, `${SITE_URL}${path}`]));
    const markets: MetadataRoute.Sitemap = ['', ...MARKET_IDS.map((id) => `/${id}`)].map((path) => ({
        url: `${SITE_URL}${path || '/'}`,
        changeFrequency: 'monthly',
        priority: path ? 1 : 0.5,
        alternates: { languages },
    }));
    const coRates: MetadataRoute.Sitemap = [
        {
            url: `${SITE_URL}/co/tasas-credito-hipotecario`,
            lastModified: coRatesData.generatedAt || undefined,
            changeFrequency: 'weekly',
            priority: 0.9,
        },
    ];
    return [...markets, ...coRates];
}
