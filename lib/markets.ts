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
    /** Comisión por amortización anticipada: valor sugerido e impuesto sobre la comisión. Sin definir = no se muestra el campo. */
    prepaymentFee?: { defaultPercent: number; taxOnFeePercent?: number };
    /** Fuentes legales que respaldan las notas del mercado. */
    legalSources: { label: string; url: string }[];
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
        legalSources: [
            {
                label: 'Ley 546 de 1999 (Superintendencia Financiera de Colombia)',
                url: 'https://www.superfinanciera.gov.co/publicaciones/18864/normativaconceptos-y-jurisprudencia-conceptoshistorico-doctrina-y-conceptos-anteriores-superintendencias-bancaria-y-de-valores-doctrinas-y-conceptos-financieros-indice-general-creditos-de-vivienda-18864',
            },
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
        prepaymentFee: { defaultPercent: 0.5, taxOnFeePercent: 4 },
        legalSources: [
            {
                label: 'Decreto-Lei n.º 74-A/2017 (Banco de Portugal)',
                url: 'https://www.bportugal.pt/sites/default/files/anexos/legislacoes/447011722_4.doc.pdf',
            },
            {
                label: 'OE2027: aprovada a suspensão da comissão de reembolso antecipado (DN, 18/11/2026)',
                url: 'https://www.dn.pt/pol%C3%ADtica/oe2027-aprovada-a-suspenso-da-comisso-de-reembolso-antecipado-de-crditos-habitao',
            },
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
        prepaymentFee: { defaultPercent: 0.25 },
        legalSources: [
            {
                label: 'Banco de España: comisión por amortización anticipada (Ley 5/2019)',
                url: 'https://clientebancario.bde.es/pcb/es/menu-horizontal/podemosayudarte/comisiones/comisionesproductosbancarios/compensacion-o-comision-por-reembolso-o-amortizacion-anticipada-total-o-parcial.html',
            },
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
        legalSources: [
            {
                label: 'CFPB: What is a prepayment penalty?',
                url: 'https://www.consumerfinance.gov/ask-cfpb/what-is-a-prepayment-penalty-en-1957/',
            },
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
