import type { GuideMeta } from './co';

export const PT_GUIDES: GuideMeta[] = [
    {
        slug: 'amortizacao-antecipada-sem-comissao-2027',
        title: 'Amortização antecipada sem comissão em 2027: quanto poupa e quando compensa',
        description:
            'A partir de 1 de janeiro de 2027 deixa de haver comissão de amortização antecipada no crédito habitação a taxa variável. Veja quem fica isento, quanto poupa e se deve reduzir prazo ou prestação.',
        updated: '2026-12-14',
    },
];

export const eur = (x: number, decimals = 0) =>
    `${x.toLocaleString('pt-PT', { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: 'always' } as Intl.NumberFormatOptions)} €`;
