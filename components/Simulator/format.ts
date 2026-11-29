import type { MarketConfig } from '@/lib/markets';

export function currencyFormatter(market: MarketConfig, decimals = market.currencyDecimals) {
    const fmt = new Intl.NumberFormat(market.locale, {
        style: 'currency',
        currency: market.currency,
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });
    return (value: number) => fmt.format(value);
}

/** Formato compacto para ejes de gráfica (p. ej. "$200 M"). */
export function compactFormatter(market: MarketConfig) {
    const fmt = new Intl.NumberFormat(market.locale, {
        style: 'currency',
        currency: market.currency,
        notation: 'compact',
        maximumFractionDigits: 1,
    });
    return (value: number) => fmt.format(value);
}

export interface DurationLabels {
    years: string;
    yearOne: string;
    months: string;
    monthOne: string;
}

export function formatDuration(totalMonths: number, labels: DurationLabels): string {
    const y = Math.floor(totalMonths / 12);
    const m = totalMonths % 12;
    const ys = `${y} ${y === 1 ? labels.yearOne : labels.years}`;
    const ms = `${m} ${m === 1 ? labels.monthOne : labels.months}`;
    if (y === 0) return ms;
    if (m === 0) return ys;
    return `${ys} ${ms}`;
}
