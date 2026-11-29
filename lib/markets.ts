import type { RateKind } from './engine/rates';
import type { Dictionary } from './i18n/types';
import esCO from './i18n/es-CO';
import esES from './i18n/es-ES';
import ptPT from './i18n/pt-PT';
import enUS from './i18n/en-US';

export const SITE_URL = 'https://www.loanprojections.com';

export type MarketId = 'co' | 'pt' | 'es' | 'us';

export interface MarketConfig {
    id: MarketId;
    /** Etiqueta BCP 47 para lang, hreflang e Intl. */
    locale: string;
    currency: string;
    currencyDecimals: number;
    flag: string;
    name: string;
    /** Separadores para los campos numéricos. */
    thousandSeparator: string;
    decimalSeparator: string;
    /** Tipos de tasa disponibles, con la jerga local. El primero es el predeterminado. */
    rateKinds: { kind: RateKind; label: string }[];
    /** Valores de ejemplo para los campos. */
    example: { amount: number; rate: number; years: number; monthlyExtra: number };
}

export const MARKETS: Record<MarketId, MarketConfig> = {
    co: {
        id: 'co',
        locale: 'es-CO',
        currency: 'COP',
        currencyDecimals: 0,
        flag: '/flags/co.svg',
        name: 'Colombia',
        thousandSeparator: '.',
        decimalSeparator: ',',
        rateKinds: [
            { kind: 'effectiveAnnual', label: 'EA' },
            { kind: 'nominalAnnual', label: 'NMV' },
            { kind: 'monthly', label: 'MV' },
        ],
        example: { amount: 200_000_000, rate: 13, years: 20, monthlyExtra: 200_000 },
    },
    pt: {
        id: 'pt',
        locale: 'pt-PT',
        currency: 'EUR',
        currencyDecimals: 2,
        flag: '/flags/pt.png',
        name: 'Portugal',
        thousandSeparator: ' ',
        decimalSeparator: ',',
        rateKinds: [
            { kind: 'nominalAnnual', label: 'TAN' },
            { kind: 'effectiveAnnual', label: 'TAE' },
            { kind: 'monthly', label: 'Mensal' },
        ],
        example: { amount: 150_000, rate: 3.5, years: 30, monthlyExtra: 100 },
    },
    es: {
        id: 'es',
        locale: 'es-ES',
        currency: 'EUR',
        currencyDecimals: 2,
        flag: '/flags/es.png',
        name: 'España',
        thousandSeparator: '.',
        decimalSeparator: ',',
        rateKinds: [
            { kind: 'nominalAnnual', label: 'TIN' },
            { kind: 'effectiveAnnual', label: 'TAE' },
            { kind: 'monthly', label: 'Mensual' },
        ],
        example: { amount: 150_000, rate: 3, years: 25, monthlyExtra: 100 },
    },
    us: {
        id: 'us',
        locale: 'en-US',
        currency: 'USD',
        currencyDecimals: 2,
        flag: '/flags/us.svg',
        name: 'United States',
        thousandSeparator: ',',
        decimalSeparator: '.',
        rateKinds: [
            { kind: 'nominalAnnual', label: 'Annual rate' },
            { kind: 'effectiveAnnual', label: 'APY' },
            { kind: 'monthly', label: 'Monthly' },
        ],
        example: { amount: 300_000, rate: 6.5, years: 30, monthlyExtra: 200 },
    },
};

export const MARKET_IDS = Object.keys(MARKETS) as MarketId[];

const DICTIONARIES: Record<MarketId, Dictionary> = { co: esCO, pt: ptPT, es: esES, us: enUS };

export function isMarketId(value: string): value is MarketId {
    return (MARKET_IDS as string[]).includes(value);
}

export function getDictionary(id: MarketId): Dictionary {
    return DICTIONARIES[id];
}

/** Mapa hreflang → ruta, incluido x-default, para metadata y sitemap. */
export function hreflangAlternates(): Record<string, string> {
    const langs: Record<string, string> = {};
    for (const id of MARKET_IDS) langs[MARKETS[id].locale] = `/${id}`;
    langs['x-default'] = '/';
    return langs;
}

/**
 * Elige el mercado a partir de la cabecera Accept-Language.
 * Español de España → es; resto del español → co; portugués → pt; inglés → us.
 */
export function marketFromAcceptLanguage(header: string | null): MarketId | null {
    if (!header) return null;
    const tags = header
        .split(',')
        .map((part) => {
            const [tag, q] = part.trim().split(';q=');
            return { tag: tag.toLowerCase(), q: q ? parseFloat(q) : 1 };
        })
        .filter((t) => t.tag && !Number.isNaN(t.q))
        .sort((a, b) => b.q - a.q);
    for (const { tag } of tags) {
        if (tag === 'es-es') return 'es';
        if (tag.startsWith('es')) return 'co';
        if (tag.startsWith('pt')) return 'pt';
        if (tag.startsWith('en')) return 'us';
    }
    return null;
}
