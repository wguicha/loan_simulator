'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { compareStrategies, prepaymentFeeCost, toMonthlyRate, type Comparison, type RateKind } from '@/lib/engine';
import { MARKETS, type MarketId } from '@/lib/markets';
import type { Dictionary } from '@/lib/i18n/types';
import NumberField from './NumberField';
import BalanceChart, { SERIES_COLORS } from './BalanceChart';
import ScheduleTable from './ScheduleTable';
import YearStrip from './YearStrip';
import { currencyFormatter, formatDuration } from './format';
import { parseSimulatorParams } from '@/lib/simulator-link';
import styles from './Simulator.module.css';

interface Props {
    marketId: MarketId;
    dict: Dictionary;
    /** Título e introducción, renderizados en servidor, que encabezan la banda superior. */
    children?: React.ReactNode;
}

const MAX_MONTHS = 600;

const Simulator: React.FC<Props> = ({ marketId, dict, children }) => {
    const market = MARKETS[marketId];
    const f = dict.form;
    const r = dict.results;

    const [amount, setAmount] = useState<number | undefined>(market.example.amount);
    const [rate, setRate] = useState<number | undefined>(market.example.rate);
    const [rateKind, setRateKind] = useState<RateKind>(market.rateKinds[0].kind);
    const [term, setTerm] = useState<number | undefined>(market.example.years);
    const [termUnit, setTermUnit] = useState<'years' | 'months'>('years');
    const [monthlyAmount, setMonthlyAmount] = useState<number | undefined>(market.example.monthlyExtra);
    const [percent, setPercent] = useState<number | undefined>();
    const [periodicAmount, setPeriodicAmount] = useState<number | undefined>();
    const [periodicEvery, setPeriodicEvery] = useState<6 | 12>(12);
    const [lumpAmount, setLumpAmount] = useState<number | undefined>();
    const [lumpMonth, setLumpMonth] = useState<number | undefined>(12);
    const [feePercent, setFeePercent] = useState<number | undefined>(market.prepaymentFee?.defaultPercent);

    // Enlaces compartibles (ver lib/simulator-link.ts). La tasa se toma como efectiva anual y el plazo en años.
    useEffect(() => {
        const { params: q, hasExtras } = parseSimulatorParams(window.location.search);
        if (q.comissao !== undefined && market.prepaymentFee) setFeePercent(q.comissao);
        if (q.tasa !== undefined) {
            setRate(q.tasa);
            if (market.rateKinds.some((k) => k.kind === 'effectiveAnnual')) setRateKind('effectiveAnnual');
        }
        if (q.monto !== undefined) setAmount(q.monto);
        if (q.plazo !== undefined) {
            setTerm(q.plazo);
            setTermUnit('years');
        }
        if (hasExtras) {
            // El enlace define los abonos: los que no trae quedan vacíos en lugar del ejemplo.
            setMonthlyAmount(q.mensual || undefined);
            setPercent(q.pct || undefined);
            setPeriodicAmount(q.periodico || undefined);
            if (q.cada) setPeriodicEvery(q.cada);
            setLumpAmount(q.unico || undefined);
            if (q.mes) setLumpMonth(q.mes);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const months = Math.min(MAX_MONTHS, Math.round((term ?? 0) * (termUnit === 'years' ? 12 : 1)));

    const comparison: Comparison | null = useMemo(() => {
        if (!amount || !months || rate === undefined) return null;
        return compareStrategies({
            principal: amount,
            monthlyRate: toMonthlyRate(rate, rateKind),
            months,
            extras: {
                monthlyAmount,
                percentOfPayment: percent,
                periodic: periodicAmount ? { amount: periodicAmount, everyMonths: periodicEvery } : undefined,
                lumpSum: lumpAmount && lumpMonth ? { amount: lumpAmount, month: lumpMonth } : undefined,
            },
        });
    }, [amount, rate, rateKind, months, monthlyAmount, percent, periodicAmount, periodicEvery, lumpAmount, lumpMonth]);

    const money = currencyFormatter(market);
    const moneyRound = currencyFormatter(market, 0);
    const dur = (m: number) => formatDuration(m, f);

    const scenarios = comparison
        ? ([
              { key: 'base', label: r.noExtras, res: comparison.base, color: SERIES_COLORS.base },
              ...(comparison.hasExtras
                  ? [
                        { key: 'reduceTerm', label: r.reduceTerm, res: comparison.reduceTerm, color: SERIES_COLORS.reduceTerm },
                        { key: 'reducePayment', label: r.reducePayment, res: comparison.reducePayment, color: SERIES_COLORS.reducePayment },
                    ]
                  : []),
          ] as const)
        : [];

    const startYear = new Date().getFullYear();
    const saved = comparison && comparison.hasExtras ? comparison.base.months - comparison.reduceTerm.months : 0;
    const feeTax = market.prepaymentFee?.taxOnFeePercent ?? 0;
    const feeFor = (totalExtra: number) => (market.prepaymentFee ? prepaymentFeeCost(totalExtra, feePercent ?? 0, feeTax) : 0);
    const hasFee = !!market.prepaymentFee && (feePercent ?? 0) > 0;
    const fill = (text: string, values: Record<string, string>) =>
        Object.entries(values).reduce((t, [k, v]) => t.replace(`{${k}}`, v), text);

    return (
        <div className={styles.simulator}>
            <div className={styles.band}>
                {children}
                <div className={styles.bandGrid}>
                    <section className={`${styles.card} ${styles.form}`} aria-label={f.extrasTitle}>
                        <NumberField id="amount" label={f.amount} value={amount} onChange={setAmount} market={market} currency />
                        <NumberField id="rate" label={f.rate} value={rate} onChange={setRate} market={market} decimals={3} suffix=" %">
                            <select
                                className={styles.select}
                                value={rateKind}
                                onChange={(e) => setRateKind(e.target.value as RateKind)}
                                aria-label={f.rate}
                            >
                                {market.rateKinds.map((k) => (
                                    <option key={k.kind} value={k.kind}>
                                        {k.label}
                                    </option>
                                ))}
                            </select>
                        </NumberField>
                        <NumberField id="term" label={f.term} value={term} onChange={setTerm} market={market}>
                            <select
                                className={styles.select}
                                value={termUnit}
                                onChange={(e) => setTermUnit(e.target.value as 'years' | 'months')}
                                aria-label={f.term}
                            >
                                <option value="years">{f.years}</option>
                                <option value="months">{f.months}</option>
                            </select>
                        </NumberField>

                        <h2 className={styles.h3}>{f.extrasTitle}</h2>
                        <p className={styles.hint}>{f.extrasHint}</p>
                        <NumberField
                            id="monthlyAmount"
                            label={f.monthlyAmount}
                            value={monthlyAmount}
                            onChange={setMonthlyAmount}
                            market={market}
                            currency
                        />
                        <NumberField
                            id="percent"
                            label={f.percentOfPayment}
                            value={percent}
                            onChange={setPercent}
                            market={market}
                            decimals={2}
                            suffix=" %"
                        />
                        <NumberField
                            id="periodicAmount"
                            label={f.periodicAmount}
                            value={periodicAmount}
                            onChange={setPeriodicAmount}
                            market={market}
                            currency
                        >
                            <select
                                className={styles.select}
                                value={periodicEvery}
                                onChange={(e) => setPeriodicEvery(Number(e.target.value) as 6 | 12)}
                                aria-label={f.periodicEvery}
                            >
                                <option value={6}>{f.every6}</option>
                                <option value={12}>{f.every12}</option>
                            </select>
                        </NumberField>
                        <div className={styles.pair}>
                            <NumberField
                                id="lumpAmount"
                                label={f.lumpAmount}
                                value={lumpAmount}
                                onChange={setLumpAmount}
                                market={market}
                                currency
                            />
                            <NumberField id="lumpMonth" label={f.lumpMonth} value={lumpMonth} onChange={setLumpMonth} market={market} />
                        </div>
                        {market.prepaymentFee && (
                            <div className={styles.feeBlock}>
                                <NumberField
                                    id="fee"
                                    label={f.fee}
                                    value={feePercent}
                                    onChange={setFeePercent}
                                    market={market}
                                    decimals={2}
                                    suffix=" %"
                                />
                                {f.feeHint && <p className={styles.hint}>{f.feeHint}</p>}
                            </div>
                        )}
                    </section>
                    <div className={styles.heroResult} aria-live="polite">
                        {!comparison && <p className={styles.heroEmpty}>{r.empty}</p>}
                        {comparison && saved > 0 && (
                            <>
                                <p className={styles.heroBig}>{dur(saved)}</p>
                                <p className={styles.heroLine}>
                                    {fill(r.heroLine, {
                                        amount: moneyRound(
                                            comparison.base.totalInterest -
                                                comparison.reduceTerm.totalInterest -
                                                feeFor(comparison.reduceTerm.totalExtra),
                                        ),
                                    })}
                                </p>
                                <YearStrip
                                    baseMonths={comparison.base.months}
                                    newMonths={comparison.reduceTerm.months}
                                    paidLabel={r.paidYears}
                                    freedLabel={r.freedYears}
                                />
                                <p className={styles.heroFinish} suppressHydrationWarning>
                                    {fill(r.heroFinish, {
                                        year: String(startYear + Math.ceil(comparison.reduceTerm.months / 12)),
                                        baseYear: String(startYear + Math.ceil(comparison.base.months / 12)),
                                    })}
                                </p>
                            </>
                        )}
                        {comparison && saved === 0 && (
                            <>
                                <p className={styles.heroBig}>{dur(comparison.base.months)}</p>
                                <p className={styles.heroLine}>{r.heroEmpty}</p>
                                <YearStrip
                                    baseMonths={comparison.base.months}
                                    newMonths={comparison.base.months}
                                    paidLabel={r.paidYears}
                                    freedLabel={r.freedYears}
                                />
                            </>
                        )}
                    </div>
                </div>
            </div>

            {comparison && (
                <div className={styles.output}>
                    <section className={styles.card}>
                        <h2 className={styles.h2}>{r.title}</h2>
                        {comparison && (
                            <div className={styles.tableWrap}>
                                <table className={styles.compare}>
                                    <thead>
                                        <tr>
                                            <th />
                                            {scenarios.map((s) => (
                                                <th key={s.key}>
                                                    <span className={styles.swatch} style={{ background: s.color }} />
                                                    {s.label}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <th scope="row">{r.term}</th>
                                            {scenarios.map((s) => (
                                                <td key={s.key}>{dur(s.res.months)}</td>
                                            ))}
                                        </tr>
                                        <tr>
                                            <th scope="row">{r.initialPayment}</th>
                                            {scenarios.map((s) => (
                                                <td key={s.key}>{money(s.res.initialPayment)}</td>
                                            ))}
                                        </tr>
                                        <tr>
                                            <th scope="row">{r.paymentAfterYear}</th>
                                            {scenarios.map((s) => (
                                                <td key={s.key}>{money(s.res.paymentAfterYear)}</td>
                                            ))}
                                        </tr>
                                        <tr>
                                            <th scope="row">{r.averagePayment}</th>
                                            {scenarios.map((s) => (
                                                <td key={s.key}>{money(s.res.averagePayment)}</td>
                                            ))}
                                        </tr>
                                        <tr>
                                            <th scope="row">{r.totalInterest}</th>
                                            {scenarios.map((s) => (
                                                <td key={s.key}>{moneyRound(s.res.totalInterest)}</td>
                                            ))}
                                        </tr>
                                        {comparison.hasExtras && (
                                            <tr className={styles.savingsRow}>
                                                <th scope="row">{r.interestSaved}</th>
                                                {scenarios.map((s) => (
                                                    <td key={s.key}>
                                                        {s.key === 'base'
                                                            ? '—'
                                                            : moneyRound(comparison.base.totalInterest - s.res.totalInterest)}
                                                    </td>
                                                ))}
                                            </tr>
                                        )}
                                        {comparison.hasExtras && hasFee && (
                                            <tr>
                                                <th scope="row">{r.feeCost}</th>
                                                {scenarios.map((s) => (
                                                    <td key={s.key}>{s.key === 'base' ? '—' : moneyRound(feeFor(s.res.totalExtra))}</td>
                                                ))}
                                            </tr>
                                        )}
                                        {comparison.hasExtras && hasFee && (
                                            <tr className={styles.savingsRow}>
                                                <th scope="row">{r.netSaving}</th>
                                                {scenarios.map((s) => (
                                                    <td key={s.key}>
                                                        {s.key === 'base'
                                                            ? '—'
                                                            : moneyRound(
                                                                  comparison.base.totalInterest -
                                                                      s.res.totalInterest -
                                                                      feeFor(s.res.totalExtra),
                                                              )}
                                                    </td>
                                                ))}
                                            </tr>
                                        )}
                                        {comparison.hasExtras && (
                                            <tr className={styles.savingsRow}>
                                                <th scope="row">{r.timeSaved}</th>
                                                {scenarios.map((s) => (
                                                    <td key={s.key}>
                                                        {s.key === 'base' || s.res.months === comparison.base.months
                                                            ? '—'
                                                            : dur(comparison.base.months - s.res.months)}
                                                    </td>
                                                ))}
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}
                        <div className={styles.tip}>
                            <p>{r.tip}</p>
                            <p className={styles.warning}>{r.changeWarning}</p>
                            <p className={styles.sources}>
                                {r.sourcesLabel}:{' '}
                                {market.legalSources.map((src, i) => (
                                    <React.Fragment key={src.url}>
                                        {i > 0 && '; '}
                                        <a href={src.url} target="_blank" rel="noopener noreferrer">
                                            {src.label}
                                        </a>
                                    </React.Fragment>
                                ))}
                            </p>
                        </div>
                    </section>

                    {comparison && (
                        <section className={`${styles.card} ${styles.chartCard}`}>
                            <h2 className={styles.h2}>{r.chartTitle}</h2>
                            <BalanceChart comparison={comparison} market={market} dict={dict} />
                        </section>
                    )}
                </div>
            )}

            {comparison && (
                <div className={styles.full}>
                    <ScheduleTable comparison={comparison} market={market} dict={dict} />
                </div>
            )}
        </div>
    );
};

export default Simulator;
