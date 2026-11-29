import { fixedPayment } from './rates';

/** Abonos extraordinarios. Todos son opcionales y se pueden combinar. */
export interface ExtraPayments {
    /** Monto fijo adicional cada mes. */
    monthlyAmount?: number;
    /** Porcentaje adicional sobre la cuota programada cada mes (10 = 10%). */
    percentOfPayment?: number;
    /** Abono periódico, p. ej. la prima cada 6 meses o un abono anual cada 12. */
    periodic?: { amount: number; everyMonths: number; firstMonth?: number };
    /** Abono único en un mes concreto (1 = primer mes). */
    lumpSum?: { amount: number; month: number };
}

/**
 * Qué hace el banco con el abono:
 *  - reduceTerm: se mantiene la cuota y el crédito termina antes.
 *  - reducePayment: se mantiene el plazo y la cuota se recalcula a la baja.
 */
export type ExtraStrategy = 'reduceTerm' | 'reducePayment';

export interface LoanInput {
    principal: number;
    /** Tasa mensual decimal (usar toMonthlyRate). */
    monthlyRate: number;
    months: number;
    extras?: ExtraPayments;
    strategy?: ExtraStrategy;
}

export interface ScheduleRow {
    month: number;
    /** Cuota programada pagada este mes (intereses + capital), sin abonos. */
    payment: number;
    interest: number;
    /** Capital pagado por la cuota programada. */
    principal: number;
    /** Abono extraordinario aplicado a capital este mes. */
    extra: number;
    /** Saldo al final del mes. */
    balance: number;
}

export interface LoanResult {
    rows: ScheduleRow[];
    /** Cuota inicial. */
    initialPayment: number;
    /** Cuota del último mes completo (cambia con reducePayment). */
    finalPayment: number;
    /** Cuota programada vigente después de 12 meses (mes 13), o la última si el crédito termina antes. */
    paymentAfterYear: number;
    /** Promedio de las cuotas programadas pagadas (sin abonos). */
    averagePayment: number;
    months: number;
    totalInterest: number;
    totalExtra: number;
    /** Todo lo pagado: cuotas + abonos. */
    totalPaid: number;
}

const EPS = 0.005;

export function extraForMonth(month: number, scheduledPayment: number, extras: ExtraPayments | undefined): number {
    if (!extras) return 0;
    let extra = 0;
    if (extras.monthlyAmount && extras.monthlyAmount > 0) extra += extras.monthlyAmount;
    if (extras.percentOfPayment && extras.percentOfPayment > 0) {
        extra += scheduledPayment * (extras.percentOfPayment / 100);
    }
    const p = extras.periodic;
    if (p && p.amount > 0 && p.everyMonths > 0) {
        const first = p.firstMonth ?? p.everyMonths;
        if (month >= first && (month - first) % p.everyMonths === 0) extra += p.amount;
    }
    const l = extras.lumpSum;
    if (l && l.amount > 0 && l.month === month) extra += l.amount;
    return extra;
}

/** Tabla de amortización con cuota fija y abonos extraordinarios opcionales. */
export function amortize(input: LoanInput): LoanResult {
    const { principal, monthlyRate: r, months, extras } = input;
    const strategy = input.strategy ?? 'reduceTerm';
    const rows: ScheduleRow[] = [];
    if (principal <= 0 || months <= 0) {
        return { rows, initialPayment: 0, finalPayment: 0, paymentAfterYear: 0, averagePayment: 0, months: 0, totalInterest: 0, totalExtra: 0, totalPaid: 0 };
    }

    const initialPayment = fixedPayment(principal, r, months);
    let payment = initialPayment;
    let balance = principal;
    let totalInterest = 0;
    let totalExtra = 0;
    let totalPaid = 0;

    for (let month = 1; month <= months && balance > EPS; month++) {
        const interest = balance * r;
        // La cuota programada nunca supera lo que se debe.
        const scheduled = Math.min(payment, balance + interest);
        const principalPaid = scheduled - interest;
        balance -= principalPaid;

        const extra = Math.min(extraForMonth(month, payment, extras), Math.max(balance, 0));
        balance -= extra;
        if (balance < EPS) balance = 0;

        totalInterest += interest;
        totalExtra += extra;
        totalPaid += scheduled + extra;
        rows.push({ month, payment: scheduled, interest, principal: principalPaid, extra, balance });

        if (strategy === 'reducePayment' && extra > 0 && balance > 0) {
            payment = fixedPayment(balance, r, months - month);
        }
    }

    const last = rows[rows.length - 1];
    const lastFull = rows.length > 1 && last.payment < payment - EPS ? rows[rows.length - 2] : last;
    return {
        rows,
        initialPayment,
        finalPayment: lastFull.payment,
        paymentAfterYear: (rows[12] ?? last).payment,
        averagePayment: rows.reduce((sum, r) => sum + r.payment, 0) / rows.length,
        months: rows.length,
        totalInterest,
        totalExtra,
        totalPaid,
    };
}

export interface Comparison {
    base: LoanResult;
    reduceTerm: LoanResult;
    reducePayment: LoanResult;
    hasExtras: boolean;
}

/** Calcula el crédito sin abonos y con abonos en ambas estrategias. */
export function compareStrategies(input: Omit<LoanInput, 'strategy'>): Comparison {
    const base = amortize({ ...input, extras: undefined });
    const reduceTerm = amortize({ ...input, strategy: 'reduceTerm' });
    const reducePayment = amortize({ ...input, strategy: 'reducePayment' });
    return { base, reduceTerm, reducePayment, hasExtras: reduceTerm.totalExtra > 0 };
}

/**
 * Costo total de la comisión por amortización anticipada sobre los abonos realizados.
 * @param totalExtra suma de abonos extraordinarios
 * @param feePercent comisión en % sobre el capital amortizado (0,5 = 0,5 %)
 * @param taxOnFeePercent impuesto sobre la comisión en % (p. ej. 4 = Imposto do Selo en Portugal)
 */
export function prepaymentFeeCost(totalExtra: number, feePercent: number, taxOnFeePercent = 0): number {
    if (totalExtra <= 0 || feePercent <= 0) return 0;
    return totalExtra * (feePercent / 100) * (1 + taxOnFeePercent / 100);
}
