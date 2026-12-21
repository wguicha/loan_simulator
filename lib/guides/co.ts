import { amortize, toMonthlyRate, type ExtraPayments, type ExtraStrategy } from '@/lib/engine';
import type { CoRatesFile } from '@/lib/co-rates/aggregate';
import ratesJson from '@/data/co-rates.json';

/** Autor que firma las guías (señal de experiencia para buscadores). Cambiar aquí para todo el sitio. */
export const AUTHOR = {
    name: 'William Guicha',
    bio: 'Ingeniero industrial con más de 20 años de experiencia en operaciones, logística y finanzas.',
    url: 'https://williamgdev.com',
};

export interface GuideMeta {
    slug: string;
    title: string;
    description: string;
    /** Fecha de la última revisión del contenido (YYYY-MM-DD). */
    updated: string;
}

export const CO_GUIDES: GuideMeta[] = [
    {
        slug: 'que-es-abono-a-capital',
        title: '¿Qué es el abono a capital? Cómo funciona y cuánto te ahorras',
        description:
            'Qué es un abono a capital en un crédito, en qué se diferencia de pagar la cuota, qué dice la ley en Colombia y una calculadora para ver cuánto te ahorras.',
        updated: '2026-12-21',
    },
    {
        slug: 'abonar-prima-credito-hipotecario',
        title: '¿Cuánto ahorras si abonas la prima a tu crédito hipotecario?',
        description:
            'Cálculo de los años y los intereses que te ahorras si abonas la prima de junio y diciembre a tu crédito de vivienda en Colombia.',
        updated: '2026-11-30',
    },
    {
        slug: 'abono-a-capital-plazo-o-cuota',
        title: 'Abono a capital: ¿reducir plazo o reducir cuota?',
        description:
            'Comparación con cifras de abonar a plazo frente a abonar a cuota en un crédito hipotecario en Colombia, y cuándo conviene cada uno.',
        updated: '2026-11-30',
    },
    {
        slug: 'carta-abono-a-capital',
        title: 'Cómo pedirle al banco un abono a capital con reducción de plazo (con carta modelo)',
        description:
            'Paso a paso y carta modelo para hacer un abono extraordinario a tu crédito de vivienda y exigir que se aplique a reducir el plazo.',
        updated: '2026-11-30',
    },
    {
        slug: 'convertir-tasa-ea-a-mensual',
        title: 'Cómo convertir una tasa efectiva anual (EA) a mensual',
        description:
            'Fórmula, calculadora y tabla para pasar de tasa EA a tasa mes vencido (MV) y nominal anual (NMV) en créditos de Colombia.',
        updated: '2026-11-30',
    },
];

export const guideBySlug = (slug: string) => CO_GUIDES.find((g) => g.slug === slug)!;

const rates = ratesJson as CoRatesFile;

/** Tasa promedio No VIS del último mes publicado, para que los ejemplos usen una tasa actual. */
export function referenceRate(): { rate: number; month: string } {
    const last = rates.months[rates.months.length - 1];
    return { rate: last?.noVis?.weightedRate ?? 15, month: last?.month ?? '' };
}

export const monthLabel = (m: string) => {
    if (!m) return '';
    const [y, mo] = m.split('-').map(Number);
    return new Date(Date.UTC(y, mo - 1, 15)).toLocaleDateString('es-CO', { month: 'long', year: 'numeric', timeZone: 'UTC' });
};

export const dateLabel = (d: string) =>
    new Date(`${d}T12:00:00Z`).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export const cop = (x: number) => `$${Math.round(x).toLocaleString('es-CO')}`;
export const copM = (x: number) => `$${(x / 1e6).toLocaleString('es-CO', { maximumFractionDigits: 1 })} millones`;
export const pct = (x: number, d = 2) => `${x.toLocaleString('es-CO', { minimumFractionDigits: d, maximumFractionDigits: d })} %`;

export function duration(months: number): string {
    const y = Math.floor(months / 12);
    const m = months % 12;
    const ys = `${y} ${y === 1 ? 'año' : 'años'}`;
    const ms = `${m} ${m === 1 ? 'mes' : 'meses'}`;
    if (y === 0) return ms;
    if (m === 0) return ys;
    return `${ys} y ${ms}`;
}

/** Ejemplo base de las guías: crédito de $200 millones a 20 años con la tasa promedio vigente. */
export const EXAMPLE = { principal: 200_000_000, years: 20 };

export function scenario(extras?: ExtraPayments, strategy: ExtraStrategy = 'reduceTerm', ratePct = referenceRate().rate) {
    const months = EXAMPLE.years * 12;
    const monthlyRate = toMonthlyRate(ratePct, 'effectiveAnnual');
    const base = amortize({ principal: EXAMPLE.principal, monthlyRate, months });
    const res = amortize({ principal: EXAMPLE.principal, monthlyRate, months, extras, strategy });
    return {
        base,
        res,
        monthsSaved: base.months - res.months,
        interestSaved: base.totalInterest - res.totalInterest,
    };
}
