'use client';

import React, { useState } from 'react';
import type { MonthData, ProductKey } from '@/lib/co-rates/aggregate';
import styles from './Rates.module.css';

interface Props {
    current: MonthData;
    previous?: MonthData;
    monthLabel: string;
}

const LABELS: Record<ProductKey, string> = { noVis: 'Vivienda No VIS', vis: 'Vivienda VIS' };
type SortKey = 'rate' | 'amount';

const pct = (x: number) => `${x.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} %`;
const millions = (x: number) => `$${Math.round(x / 1e6).toLocaleString('es-CO')} M`;

export default function RatesTable({ current, previous, monthLabel }: Props) {
    const [product, setProduct] = useState<ProductKey>('noVis');
    const [sort, setSort] = useState<SortKey>('rate');
    const data = current[product];
    const prev = previous?.[product];
    const prevRate = new Map(prev?.entities.map((e) => [e.entity, e.rate]) ?? []);
    const rows = [...(data?.entities ?? [])].sort((a, b) => (sort === 'rate' ? a.rate - b.rate : b.amount - a.amount));

    return (
        <section className={styles.card}>
            <div className={styles.tableHeader}>
                <h2 className={styles.h2}>Tasa por entidad, {monthLabel}</h2>
                <div className={styles.toggle} role="tablist" aria-label="Tipo de vivienda">
                    {(Object.keys(LABELS) as ProductKey[]).map((k) => (
                        <button
                            key={k}
                            type="button"
                            role="tab"
                            aria-selected={product === k}
                            className={product === k ? styles.toggleOn : undefined}
                            onClick={() => setProduct(k)}
                        >
                            {LABELS[k]}
                        </button>
                    ))}
                </div>
            </div>
            {!data ? (
                <p className={styles.muted}>Sin datos para este mes.</p>
            ) : (
                <div className={styles.tableWrap}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th scope="col">Entidad</th>
                                <th scope="col">
                                    <button
                                        type="button"
                                        className={styles.sortBtn}
                                        onClick={() => setSort('rate')}
                                        aria-pressed={sort === 'rate'}
                                    >
                                        Tasa EA {sort === 'rate' ? '↑' : ''}
                                    </button>
                                </th>
                                <th scope="col">vs. mes anterior</th>
                                <th scope="col">
                                    <button
                                        type="button"
                                        className={styles.sortBtn}
                                        onClick={() => setSort('amount')}
                                        aria-pressed={sort === 'amount'}
                                    >
                                        Desembolsado {sort === 'amount' ? '↓' : ''}
                                    </button>
                                </th>
                                <th scope="col">Créditos</th>
                                <th scope="col">
                                    <span className={styles.srOnly}>Simular</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((e) => {
                                const before = prevRate.get(e.entity);
                                const diff = before === undefined ? undefined : e.rate - before;
                                return (
                                    <tr key={e.entity} className={e.rate <= data.weightedRate ? styles.below : undefined}>
                                        <th scope="row">{e.entity}</th>
                                        <td className={styles.rate}>{pct(e.rate)}</td>
                                        <td
                                            className={
                                                diff === undefined
                                                    ? styles.muted
                                                    : diff > 0
                                                      ? styles.up
                                                      : diff < 0
                                                        ? styles.down
                                                        : styles.muted
                                            }
                                        >
                                            {diff === undefined
                                                ? '—'
                                                : `${diff > 0 ? '+' : ''}${diff.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} pp`}
                                        </td>
                                        <td>{millions(e.amount)}</td>
                                        <td>{e.loans.toLocaleString('es-CO')}</td>
                                        <td>
                                            <a className={styles.simLink} rel="nofollow" href={`/co?tasa=${e.rate}`}>
                                                Simular
                                            </a>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                        <tfoot>
                            <tr>
                                <th scope="row">Promedio ponderado del sistema</th>
                                <td className={styles.rate}>{pct(data.weightedRate)}</td>
                                <td className={styles.muted}>
                                    {prev
                                        ? `${data.weightedRate - prev.weightedRate > 0 ? '+' : ''}${(
                                              data.weightedRate - prev.weightedRate
                                          ).toLocaleString('es-CO', {
                                              minimumFractionDigits: 2,
                                              maximumFractionDigits: 2,
                                          })} pp`
                                        : '—'}
                                </td>
                                <td>{millions(data.amount)}</td>
                                <td>{data.loans.toLocaleString('es-CO')}</td>
                                <td>
                                    <a className={styles.simLink} rel="nofollow" href={`/co?tasa=${data.weightedRate}`}>
                                        Simular
                                    </a>
                                </td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            )}
            <p className={styles.note}>
                Resaltadas: entidades con tasa igual o inferior al promedio ponderado. &quot;Simular&quot; abre el simulador con esa tasa.
            </p>
        </section>
    );
}
