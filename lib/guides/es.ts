import type { GuideMeta } from './co';

export const ES_GUIDES: GuideMeta[] = [
    {
        slug: 'amortizar-hipoteca-reducir-cuota-o-plazo',
        title: 'Amortizar hipoteca: ¿reducir cuota o plazo? Cálculo y comisiones',
        description:
            'Cuánto ahorras al amortizar tu hipoteca reduciendo plazo o cuota, qué comisión puede cobrar el banco según la Ley 5/2019 y cuándo no conviene amortizar.',
        updated: '2026-12-21',
    },
];

export const eurEs = (x: number, decimals = 0) =>
    `${x.toLocaleString('es-ES', { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: 'always' } as Intl.NumberFormatOptions)} €`;
