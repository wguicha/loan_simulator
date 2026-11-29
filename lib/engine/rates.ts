/**
 * Tipos de tasa según su naturaleza matemática. Cada mercado los etiqueta con su propia
 * jerga (EA/TEA en Colombia, TAE en España y Portugal, APY en EE. UU., etc.).
 *  - effectiveAnnual: tasa efectiva anual (EA, TAE, APY)
 *  - nominalAnnual:   tasa nominal anual pagadera mensualmente (NA/NMV, TIN, TAN, nominal rate)
 *  - monthly:         tasa periódica mensual (MV, mensual)
 */
export type RateKind = 'effectiveAnnual' | 'nominalAnnual' | 'monthly';

/** Convierte una tasa expresada en porcentaje (13 = 13%) a tasa mensual decimal. */
export function toMonthlyRate(ratePercent: number, kind: RateKind): number {
    const r = ratePercent / 100;
    switch (kind) {
        case 'effectiveAnnual':
            return Math.pow(1 + r, 1 / 12) - 1;
        case 'nominalAnnual':
            return r / 12;
        case 'monthly':
            return r;
    }
}

/** Cuota fija (sistema francés) para un saldo, tasa mensual decimal y número de meses. */
export function fixedPayment(principal: number, monthlyRate: number, months: number): number {
    if (months <= 0) return 0;
    if (monthlyRate === 0) return principal / months;
    return (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months));
}
