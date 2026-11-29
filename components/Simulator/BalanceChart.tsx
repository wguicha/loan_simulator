'use client';

import React, { useMemo } from 'react';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { Comparison } from '@/lib/engine';
import type { MarketConfig } from '@/lib/markets';
import type { Dictionary } from '@/lib/i18n/types';
import { compactFormatter, currencyFormatter } from './format';

export const SERIES_COLORS = { base: '#9aa3b5', reduceTerm: '#2a45e8', reducePayment: '#ff7a3d' };

interface Props {
    comparison: Comparison;
    market: MarketConfig;
    dict: Dictionary;
}

const BalanceChart: React.FC<Props> = ({ comparison, market, dict }) => {
    const data = useMemo(() => {
        const { base, reduceTerm, reducePayment } = comparison;
        // Un punto por mes; se agrega el mes 0 con el saldo inicial.
        const principal = base.rows.length ? base.rows[0].balance + base.rows[0].principal : 0;
        const points = [{ month: 0, base: principal, reduceTerm: principal, reducePayment: principal }];
        for (let i = 0; i < base.rows.length; i++) {
            points.push({
                month: i + 1,
                base: base.rows[i].balance,
                reduceTerm: reduceTerm.rows[i]?.balance ?? 0,
                reducePayment: reducePayment.rows[i]?.balance ?? 0,
            });
        }
        return points;
    }, [comparison]);

    const money = currencyFormatter(market, 0);
    const compact = compactFormatter(market);

    return (
        <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data} margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
                <CartesianGrid stroke="#eef0f6" vertical={false} />
                <XAxis
                    dataKey="month"
                    type="number"
                    domain={[0, 'dataMax']}
                    tickFormatter={(m: number) => `${Math.round(m / 12)}`}
                    ticks={data.filter((d) => d.month % 60 === 0).map((d) => d.month)}
                    label={{ value: dict.form.years, position: 'insideBottomRight', offset: -4, fontSize: 12 }}
                    tick={{ fontSize: 12 }}
                />
                <YAxis tickFormatter={compact} tick={{ fontSize: 12 }} width={80} />
                <Tooltip formatter={(v: number) => money(v)} labelFormatter={(m: number) => `${dict.results.month} ${m}`} />
                <Legend verticalAlign="top" wrapperStyle={{ paddingBottom: 12, fontSize: 13 }} />
                <Line
                    type="monotone"
                    dataKey="base"
                    name={dict.results.noExtras}
                    stroke={SERIES_COLORS.base}
                    strokeWidth={2}
                    dot={false}
                    strokeDasharray="5 4"
                />
                {comparison.hasExtras && (
                    <Line
                        type="monotone"
                        dataKey="reducePayment"
                        name={dict.results.reducePayment}
                        stroke={SERIES_COLORS.reducePayment}
                        strokeWidth={2}
                        dot={false}
                    />
                )}
                {comparison.hasExtras && (
                    <Line
                        type="monotone"
                        dataKey="reduceTerm"
                        name={dict.results.reduceTerm}
                        stroke={SERIES_COLORS.reduceTerm}
                        strokeWidth={2.5}
                        dot={false}
                    />
                )}
            </LineChart>
        </ResponsiveContainer>
    );
};

export default BalanceChart;
