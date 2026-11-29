'use client';

import React from 'react';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { MonthData } from '@/lib/co-rates/aggregate';

interface Props {
    months: MonthData[];
}

const short = (m: string) => {
    const [y, mo] = m.split('-').map(Number);
    return new Date(Date.UTC(y, mo - 1, 15)).toLocaleDateString('es-CO', { month: 'short', year: '2-digit', timeZone: 'UTC' });
};

export default function RatesHistory({ months }: Props) {
    const data = months.map((m) => ({ month: short(m.month), noVis: m.noVis?.weightedRate, vis: m.vis?.weightedRate }));
    const values = data.flatMap((d) => [d.noVis, d.vis]).filter((v): v is number => typeof v === 'number');
    const lo = Math.floor(Math.min(...values) - 0.5);
    const hi = Math.ceil(Math.max(...values) + 0.5);
    return (
        <ResponsiveContainer width="100%" height={280}>
            <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
                <CartesianGrid stroke="#eef0f6" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis domain={[lo, hi]} tickFormatter={(v: number) => `${v} %`} tick={{ fontSize: 12 }} width={56} />
                <Tooltip formatter={(v: number) => `${v.toLocaleString('es-CO', { minimumFractionDigits: 2 })} % EA`} />
                <Legend verticalAlign="top" wrapperStyle={{ paddingBottom: 10, fontSize: 13 }} />
                <Line type="monotone" dataKey="noVis" name="No VIS" stroke="#2a45e8" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="vis" name="VIS" stroke="#ff7a3d" strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart>
        </ResponsiveContainer>
    );
}
