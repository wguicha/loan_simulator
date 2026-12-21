'use client';

import { useMemo, useState } from 'react';
import { NumericFormat } from 'react-number-format';
import { amortize, toMonthlyRate, type RateKind } from '@/lib/engine';
import styles from './AbonoCalculator.module.css';

type CalcMarket = 'co' | 'es';

interface Config {
    locale: string;
    currency: string;
    decimals: number;
    thousand: string;
    decimal: string;
    rateKind: RateKind;
    t: {
        balance: string;
        rate: string;
        years: string;
        lump: string;
        term: string;
        payment: string;
        interestSaved: string;
        timeSaved: string;
        newPayment: string;
        currentPayment: string;
        note: string;
        empty: string;
        year: (n: number) => string;
        month: (n: number) => string;
        and: string;
    };
}

const CONFIG: Record<CalcMarket, Config> = {
    co: {
        locale: 'es-CO',
        currency: 'COP',
        decimals: 0,
        thousand: '.',
        decimal: ',',
        rateKind: 'effectiveAnnual',
        t: {
            balance: 'Saldo que debes',
            rate: 'Tasa (EA)',
            years: 'Plazo que te falta (años)',
            lump: 'Abono a capital',
            term: 'Si reduces el plazo',
            payment: 'Si reduces la cuota',
            interestSaved: 'Intereses que te ahorras',
            timeSaved: 'Terminas antes',
            newPayment: 'Cuota nueva',
            currentPayment: 'Cuota actual',
            note: 'El abono se aplica junto con tu próxima cuota. No incluye seguros.',
            empty: 'Escribe un abono para ver cuánto te ahorras.',
            year: (n) => (n === 1 ? '1 año' : `${n} años`),
            month: (n) => (n === 1 ? '1 mes' : `${n} meses`),
            and: 'y',
        },
    },
    es: {
        locale: 'es-ES',
        currency: 'EUR',
        decimals: 2,
        thousand: '.',
        decimal: ',',
        rateKind: 'nominalAnnual',
        t: {
            balance: 'Capital pendiente',
            rate: 'Tipo de interés (TIN)',
            years: 'Plazo restante (años)',
            lump: 'Amortización anticipada',
            term: 'Si reduces el plazo',
            payment: 'Si reduces la cuota',
            interestSaved: 'Intereses que te ahorras',
            timeSaved: 'Terminas antes',
            newPayment: 'Cuota nueva',
            currentPayment: 'Cuota actual',
            note: 'La amortización se aplica junto con la próxima cuota, sin comisión. No incluye seguros ni cambios del Euríbor.',
            empty: 'Escribe un importe a amortizar para ver cuánto te ahorras.',
            year: (n) => (n === 1 ? '1 año' : `${n} años`),
            month: (n) => (n === 1 ? '1 mes' : `${n} meses`),
            and: 'y',
        },
    },
};

interface Props {
    market: CalcMarket;
    initial: { balance: number; rate: number; years: number; lump: number };
}

export default function AbonoCalculator({ market, initial }: Props) {
    const c = CONFIG[market];
    const [balance, setBalance] = useState<number | undefined>(initial.balance);
    const [rate, setRate] = useState<number | undefined>(initial.rate);
    const [years, setYears] = useState<number | undefined>(initial.years);
    const [lump, setLump] = useState<number | undefined>(initial.lump);

    const money = (x: number, d = c.decimals) =>
        x.toLocaleString(c.locale, {
            style: 'currency',
            currency: c.currency,
            minimumFractionDigits: d,
            maximumFractionDigits: d,
            useGrouping: 'always',
        } as Intl.NumberFormatOptions);
    const duration = (m: number) => {
        const y = Math.floor(m / 12);
        const r = m % 12;
        if (y === 0) return c.t.month(r);
        if (r === 0) return c.t.year(y);
        return `${c.t.year(y)} ${c.t.and} ${c.t.month(r)}`;
    };

    const result = useMemo(() => {
        if (!balance || !rate || !years || !lump || lump <= 0 || lump >= balance) return null;
        const months = Math.round(years * 12);
        const monthlyRate = toMonthlyRate(rate, c.rateKind);
        const base = amortize({ principal: balance, monthlyRate, months });
        const extras = { lumpSum: { amount: lump, month: 1 } };
        const term = amortize({ principal: balance, monthlyRate, months, extras, strategy: 'reduceTerm' });
        const pay = amortize({ principal: balance, monthlyRate, months, extras, strategy: 'reducePayment' });
        return {
            payment: base.initialPayment,
            termSaved: base.totalInterest - term.totalInterest,
            monthsSaved: base.months - term.months,
            paySaved: base.totalInterest - pay.totalInterest,
            newPayment: pay.rows[1]?.payment ?? pay.initialPayment,
        };
    }, [balance, rate, years, lump, c.rateKind]);

    const field = (
        label: string,
        value: number | undefined,
        set: (v?: number) => void,
        opts: { money?: boolean; scale?: number; suffix?: string },
    ) => (
        <label className={styles.field}>
            <span>{label}</span>
            <NumericFormat
                value={value ?? ''}
                onValueChange={(v) => set(v.floatValue)}
                thousandSeparator={c.thousand}
                decimalSeparator={c.decimal}
                decimalScale={opts.scale ?? 0}
                allowNegative={false}
                prefix={opts.money && market === 'co' ? '$ ' : undefined}
                suffix={opts.money && market === 'es' ? ' €' : opts.suffix}
                inputMode="decimal"
                className={styles.input}
            />
        </label>
    );

    return (
        <div className={styles.calc}>
            <div className={styles.fields}>
                {field(c.t.balance, balance, setBalance, { money: true })}
                {field(c.t.rate, rate, setRate, { scale: 2, suffix: ' %' })}
                {field(c.t.years, years, setYears, { scale: 1 })}
                {field(c.t.lump, lump, setLump, { money: true })}
            </div>
            {result ? (
                <div className={styles.results} aria-live="polite">
                    <div className={`${styles.card} ${styles.best}`}>
                        <h3>{c.t.term}</h3>
                        <p className={styles.big}>{money(result.termSaved, 0)}</p>
                        <p className={styles.small}>{c.t.interestSaved}</p>
                        <p>
                            {c.t.timeSaved}: <strong>{duration(result.monthsSaved)}</strong>
                        </p>
                    </div>
                    <div className={styles.card}>
                        <h3>{c.t.payment}</h3>
                        <p className={styles.big}>{money(result.paySaved, 0)}</p>
                        <p className={styles.small}>{c.t.interestSaved}</p>
                        <p>
                            {c.t.newPayment}: <strong>{money(result.newPayment)}</strong> ({c.t.currentPayment.toLowerCase()}{' '}
                            {money(result.payment)})
                        </p>
                    </div>
                </div>
            ) : (
                <p className={styles.small}>{c.t.empty}</p>
            )}
            <p className={styles.note}>{c.t.note}</p>
        </div>
    );
}
