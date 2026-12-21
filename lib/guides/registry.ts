import { MARKETS, type MarketId } from '@/lib/markets';
import { AUTHOR, CO_GUIDES, type GuideMeta } from './co';
import { PT_GUIDES } from './pt';
import { ES_GUIDES } from './es';

/** Guías publicadas por mercado. Un mercado sin entrada no tiene guías. */
export const GUIDES: Partial<Record<MarketId, GuideMeta[]>> = { co: CO_GUIDES, pt: PT_GUIDES, es: ES_GUIDES };

export type GuideMarket = 'co' | 'pt' | 'es';

export const guidesFor = (market: string): GuideMeta[] => GUIDES[market as MarketId] ?? [];

export const findGuide = (market: string, slug: string): GuideMeta | undefined => guidesFor(market).find((g) => g.slug === slug);

/** Textos de la plantilla de guía en el idioma de cada mercado. */
export const GUIDE_UI: Record<
    GuideMarket,
    {
        crumbsLabel: string;
        simulator: string;
        guides: string;
        by: string;
        updated: string;
        faq: string;
        sources: string;
        otherGuides: string;
        warning: string;
        authorBio: string;
    }
> = {
    co: {
        crumbsLabel: 'Ruta',
        simulator: 'Simulador',
        guides: 'Guías',
        by: 'Por',
        updated: 'Actualizado el',
        faq: 'Preguntas frecuentes',
        sources: 'Fuentes',
        otherGuides: 'Otras guías',
        warning:
            'Esta guía es informativa y no es asesoría financiera ni legal. Las normas y las condiciones de cada entidad pueden cambiar: confirma con tu banco las condiciones vigentes de tu crédito antes de decidir.',
        authorBio: AUTHOR.bio,
    },
    es: {
        crumbsLabel: 'Ruta',
        simulator: 'Simulador',
        guides: 'Guías',
        by: 'Por',
        updated: 'Actualizado el',
        faq: 'Preguntas frecuentes',
        sources: 'Fuentes',
        otherGuides: 'Otras guías',
        warning:
            'Esta guía es informativa y no es asesoramiento financiero ni fiscal. Las condiciones dependen de tu escritura y de tu banco: confírmalas antes de decidir.',
        authorBio: AUTHOR.bio,
    },
    pt: {
        crumbsLabel: 'Caminho',
        simulator: 'Simulador',
        guides: 'Guias',
        by: 'Por',
        updated: 'Atualizado a',
        faq: 'Perguntas frequentes',
        sources: 'Fontes',
        otherGuides: 'Outros guias',
        warning:
            'Este artigo tem fins informativos e não constitui aconselhamento financeiro nem jurídico. As regras e as condições de cada banco podem mudar: confirme sempre com o seu banco as condições do seu contrato antes de decidir.',
        authorBio: 'Engenheiro industrial com mais de 20 anos de experiência em operações, logística e finanças.',
    },
};

export const guideDateLabel = (market: GuideMarket, d: string) =>
    new Date(`${d}T12:00:00Z`).toLocaleDateString(MARKETS[market].locale, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
    });
