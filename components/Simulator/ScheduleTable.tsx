'use client';

import React, { useEffect, useState } from 'react';
import type { Comparison, LoanResult } from '@/lib/engine';
import type { MarketConfig } from '@/lib/markets';
import type { Dictionary } from '@/lib/i18n/types';
import { currencyFormatter } from './format';
import styles from './Simulator.module.css';

type ScenarioKey = 'reduceTerm' | 'reducePayment' | 'base';

interface Props {
    comparison: Comparison;
    market: MarketConfig;
    dict: Dictionary;
}

const PAGE_SIZE = 24;

async function exportToExcel(result: LoanResult, dict: Dictionary, market: MarketConfig) {
    const XLSX = await import('xlsx');
    const s = dict.schedule;
    const header = [s.month, s.payment, s.interest, s.principal, s.extra, s.balance];
    const rows = result.rows.map((r) => [r.month, r.payment, r.interest, r.principal, r.extra, r.balance]);
    const last = rows.length + 1;
    const total = [s.total, { f: `SUM(B2:B${last})` }, { f: `SUM(C2:C${last})` }, { f: `SUM(D2:D${last})` }, { f: `SUM(E2:E${last})` }, ''];
    const sheet = XLSX.utils.aoa_to_sheet([header, ...rows, total]);
    const fmt = market.currencyDecimals > 0 ? '#,##0.00' : '#,##0';
    const range = XLSX.utils.decode_range(sheet['!ref']!);
    for (let R = 1; R <= range.e.r; R++) {
        for (let C = 1; C <= 5; C++) {
            const cell = sheet[XLSX.utils.encode_cell({ r: R, c: C })];
            if (cell) cell.z = fmt;
        }
    }
    sheet['!cols'] = [{ wch: 6 }, { wch: 16 }, { wch: 16 }, { wch: 16 }, { wch: 16 }, { wch: 18 }];
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, s.title.slice(0, 31));
    XLSX.writeFile(book, `loanprojections-${market.id}.xlsx`);
}

const ScheduleTable: React.FC<Props> = ({ comparison, market, dict }) => {
    const [scenario, setScenario] = useState<ScenarioKey>(comparison.hasExtras ? 'reduceTerm' : 'base');
    const [page, setPage] = useState(0);

    useEffect(() => {
        if (!comparison.hasExtras) setScenario('base');
    }, [comparison.hasExtras]);

    const result = comparison[scenario];
    const pages = Math.max(1, Math.ceil(result.rows.length / PAGE_SIZE));
    const current = Math.min(page, pages - 1);
    const visible = result.rows.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);
    const money = currencyFormatter(market);
    const s = dict.schedule;

    const options: { key: ScenarioKey; label: string }[] = comparison.hasExtras
        ? [
              { key: 'reduceTerm', label: dict.results.reduceTerm },
              { key: 'reducePayment', label: dict.results.reducePayment },
              { key: 'base', label: dict.results.noExtras },
          ]
        : [{ key: 'base', label: dict.results.noExtras }];

    return (
        <section className={styles.card}>
            <div className={styles.scheduleHeader}>
                <h2 className={styles.h2}>{s.title}</h2>
                <div className={styles.scheduleControls}>
                    <label className={styles.inlineLabel}>
                        {s.scenario}
                        <select
                            className={styles.select}
                            value={scenario}
                            onChange={(e) => {
                                setScenario(e.target.value as ScenarioKey);
                                setPage(0);
                            }}
                        >
                            {options.map((o) => (
                                <option key={o.key} value={o.key}>
                                    {o.label}
                                </option>
                            ))}
                        </select>
                    </label>
                    <button type="button" className={styles.secondaryButton} onClick={() => exportToExcel(result, dict, market)}>
                        {s.export}
                    </button>
                </div>
            </div>
            <div className={styles.tableWrap}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>{s.month}</th>
                            <th>{s.payment}</th>
                            <th>{s.interest}</th>
                            <th>{s.principal}</th>
                            <th>{s.extra}</th>
                            <th>{s.balance}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {visible.map((r) => (
                            <tr key={r.month}>
                                <td>{r.month}</td>
                                <td>{money(r.payment)}</td>
                                <td>{money(r.interest)}</td>
                                <td>{money(r.principal)}</td>
                                <td>{r.extra > 0 ? money(r.extra) : '—'}</td>
                                <td>{money(r.balance)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {pages > 1 && (
                <div className={styles.pager}>
                    <button type="button" className={styles.secondaryButton} disabled={current === 0} onClick={() => setPage(current - 1)}>
                        {s.previous}
                    </button>
                    <span>
                        {current + 1} / {pages}
                    </span>
                    <button
                        type="button"
                        className={styles.secondaryButton}
                        disabled={current >= pages - 1}
                        onClick={() => setPage(current + 1)}
                    >
                        {s.next}
                    </button>
                </div>
            )}
        </section>
    );
};

export default ScheduleTable;
