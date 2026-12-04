import { describe, expect, it } from 'vitest';
import { amortize, compareStrategies, extraForMonth, prepaymentFeeCost } from './amortization';
import { convertRate, fixedPayment, toMonthlyRate } from './rates';

/** Copia del algoritmo anterior (hooks/useLoanCalculator.ts) para la prueba de regresión. */
function legacy(amount: number, r: number, n: number, pct: number) {
    const monthlyPayment = amount * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    let altBalance = amount;
    const alt: { altPayment: number; altInterest: number; altBalance: number }[] = [];
    for (let i = 1; i <= n; i++) {
        if (pct > 0) {
            let altPayment = monthlyPayment * (1 + pct / 100);
            if (altBalance * (1 + r) < altPayment) altPayment = altBalance * (1 + r);
            const altInterest = altBalance * r;
            altBalance -= altPayment - altInterest;
            alt.push({ altPayment, altInterest, altBalance: altBalance > 0 ? altBalance : 0 });
        }
        if (altBalance <= 0) pct = 0;
    }
    return alt;
}

describe('rates', () => {
    it('convierte tasas a mensual', () => {
        expect(toMonthlyRate(12, 'nominalAnnual')).toBeCloseTo(0.01, 12);
        expect(toMonthlyRate(1, 'monthly')).toBeCloseTo(0.01, 12);
        expect(Math.pow(1 + toMonthlyRate(13, 'effectiveAnnual'), 12) - 1).toBeCloseTo(0.13, 12);
    });

    it('cuota fija con tasa cero', () => {
        expect(fixedPayment(1200, 0, 12)).toBe(100);
    });
});

describe('amortize', () => {
    const principal = 200_000_000;
    const monthlyRate = toMonthlyRate(13, 'effectiveAnnual');

    it('sin abonos paga el crédito en el plazo exacto', () => {
        const res = amortize({ principal, monthlyRate, months: 240 });
        expect(res.months).toBe(240);
        expect(Math.round(res.initialPayment)).toBe(2_241_929);
        expect(res.rows.at(-1)!.balance).toBe(0);
        expect(res.totalInterest / 1e6).toBeCloseTo(338.06, 1);
    });

    it('ejemplo del plan: $200.000 extra al mes termina en 179 meses', () => {
        const res = amortize({ principal, monthlyRate, months: 240, extras: { monthlyAmount: 200_000 } });
        expect(res.months).toBe(179);
        expect(res.totalInterest / 1e6).toBeCloseTo(237.0, 0);
    });

    it('ejemplo del plan: $5 millones cada 12 meses termina en 148 meses', () => {
        const res = amortize({
            principal, monthlyRate, months: 240,
            extras: { periodic: { amount: 5_000_000, everyMonths: 12 } },
        });
        expect(res.months).toBe(148);
    });

    it('abono en % coincide con el algoritmo anterior', () => {
        for (const [r, n, pct] of [[0.01, 60, 10], [toMonthlyRate(24, 'effectiveAnnual'), 36, 25], [0.008, 360, 5]]) {
            const old = legacy(100_000_000, r, n, pct);
            const res = amortize({ principal: 100_000_000, monthlyRate: r, months: n, extras: { percentOfPayment: pct } });
            const oldPaid = old.filter((o) => o.altPayment > 0);
            // El algoritmo anterior podía dejar una fila final con saldo ~0 por redondeo.
            expect(Math.abs(res.months - oldPaid.length)).toBeLessThanOrEqual(1);
            const oldInterest = old.reduce((a, o) => a + o.altInterest, 0);
            expect(res.totalInterest).toBeCloseTo(oldInterest, 0);
            res.rows.forEach((row, i) => {
                expect(row.payment + row.extra).toBeCloseTo(old[i].altPayment, 4);
                expect(row.balance).toBeCloseTo(old[i].altBalance, 2);
            });
        }
    });

    it('reducir cuota mantiene el plazo y baja la cuota', () => {
        const res = amortize({
            principal, monthlyRate, months: 240, strategy: 'reducePayment',
            extras: { lumpSum: { amount: 20_000_000, month: 12 } },
        });
        expect(res.months).toBe(240);
        expect(res.finalPayment).toBeLessThan(res.initialPayment);
        expect(res.rows.at(-1)!.balance).toBe(0);
    });

    it('reducir plazo ahorra más intereses que reducir cuota', () => {
        const cmp = compareStrategies({ principal, monthlyRate, months: 240, extras: { monthlyAmount: 300_000 } });
        expect(cmp.hasExtras).toBe(true);
        expect(cmp.reduceTerm.totalInterest).toBeLessThan(cmp.reducePayment.totalInterest);
        expect(cmp.reducePayment.totalInterest).toBeLessThan(cmp.base.totalInterest);
        expect(cmp.reduceTerm.months).toBeLessThan(cmp.base.months);
    });

    it('el capital total pagado siempre es igual al monto', () => {
        const res = amortize({
            principal: 50_000, monthlyRate: 0.005, months: 120,
            extras: { monthlyAmount: 100, percentOfPayment: 5, periodic: { amount: 2000, everyMonths: 6 }, lumpSum: { amount: 10_000, month: 3 } },
        });
        const capital = res.rows.reduce((a, r) => a + r.principal + r.extra, 0);
        expect(capital).toBeCloseTo(50_000, 4);
        expect(res.totalPaid).toBeCloseTo(50_000 + res.totalInterest, 4);
    });

    it('abono periódico con primer mes personalizado', () => {
        const extras = { periodic: { amount: 1, everyMonths: 6, firstMonth: 6 } };
        expect([5, 6, 7, 12, 18].map((m) => extraForMonth(m, 0, extras))).toEqual([0, 1, 0, 1, 1]);
    });

    it('entradas inválidas devuelven resultado vacío', () => {
        expect(amortize({ principal: 0, monthlyRate: 0.01, months: 12 }).months).toBe(0);
        expect(amortize({ principal: 1000, monthlyRate: 0.01, months: 0 }).months).toBe(0);
    });

    it('cuota tras 12 meses y promedio', () => {
        const base = amortize({ principal, monthlyRate, months: 240 });
        expect(base.paymentAfterYear).toBeCloseTo(base.initialPayment, 6);
        expect(base.averagePayment).toBeCloseTo(base.initialPayment, 6);
        const res = amortize({
            principal, monthlyRate, months: 240, strategy: 'reducePayment',
            extras: { monthlyAmount: 200_000 },
        });
        // La cuota del mes 13 ya refleja 12 recálculos y es menor que la inicial pero mayor que la final.
        expect(res.paymentAfterYear).toBeLessThan(res.initialPayment);
        expect(res.paymentAfterYear).toBeGreaterThan(res.finalPayment);
        expect(res.averagePayment).toBeLessThan(res.initialPayment);
        expect(res.averagePayment).toBeGreaterThan(res.finalPayment);
        expect(res.paymentAfterYear).toBeCloseTo(res.rows[12].payment, 6);
    });

    it('crédito de menos de 13 meses usa la última cuota', () => {
        const res = amortize({ principal: 1200, monthlyRate: 0, months: 6 });
        expect(res.paymentAfterYear).toBe(200);
    });
});

describe('prepaymentFeeCost', () => {
    it('aplica comisión e impuesto sobre la comisión', () => {
        expect(prepaymentFeeCost(10_000, 0.5)).toBeCloseTo(50, 10);
        expect(prepaymentFeeCost(10_000, 0.5, 4)).toBeCloseTo(52, 10);
        expect(prepaymentFeeCost(20_000, 2)).toBeCloseTo(400, 10);
    });

    it('sin abonos o sin comisión no cuesta nada', () => {
        expect(prepaymentFeeCost(0, 2)).toBe(0);
        expect(prepaymentFeeCost(1000, 0)).toBe(0);
    });
});

describe('convertRate', () => {
    it('EA → MV → NMV y de vuelta', () => {
        expect(convertRate(15.39, 'effectiveAnnual', 'monthly')).toBeCloseTo(1.2, 4);
        expect(convertRate(15.39, 'effectiveAnnual', 'nominalAnnual')).toBeCloseTo(14.4005, 3);
        expect(convertRate(1.2, 'monthly', 'effectiveAnnual')).toBeCloseTo(15.3895, 3);
        expect(convertRate(convertRate(12, 'nominalAnnual', 'effectiveAnnual'), 'effectiveAnnual', 'nominalAnnual')).toBeCloseTo(12, 10);
    });
});
