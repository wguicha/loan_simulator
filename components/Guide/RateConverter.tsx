'use client';

import { useState } from 'react';
import { NumericFormat } from 'react-number-format';
import { convertRate, type RateKind } from '@/lib/engine/rates';

const LABELS: Record<RateKind, string> = {
    effectiveAnnual: 'Efectiva anual (EA)',
    monthly: 'Mes vencido (MV)',
    nominalAnnual: 'Nominal anual mes vencido (NMV)',
};
const ORDER: RateKind[] = ['effectiveAnnual', 'monthly', 'nominalAnnual'];

const fmt = (x: number) => `${x.toLocaleString('es-CO', { minimumFractionDigits: 4, maximumFractionDigits: 4 })} %`;

export default function RateConverter({ initial }: { initial: number }) {
    const [value, setValue] = useState<number | undefined>(initial);
    const [kind, setKind] = useState<RateKind>('effectiveAnnual');

    return (
        <div
            style={{
                background: '#fff',
                border: '1px solid var(--line)',
                borderRadius: 16,
                padding: 20,
                margin: '8px 0 20px',
                display: 'grid',
                gap: 14,
            }}
        >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'end' }}>
                <label style={{ display: 'grid', gap: 6, fontWeight: 600, fontSize: '0.9rem' }}>
                    Tasa
                    <NumericFormat
                        value={value ?? ''}
                        onValueChange={(v) => setValue(v.floatValue)}
                        decimalSeparator=","
                        thousandSeparator="."
                        decimalScale={4}
                        allowNegative={false}
                        suffix=" %"
                        inputMode="decimal"
                        style={{
                            font: 'inherit',
                            fontSize: '1.1rem',
                            fontWeight: 700,
                            padding: '10px 12px',
                            border: '1.5px solid var(--line)',
                            borderRadius: 12,
                            width: 160,
                        }}
                    />
                </label>
                <label style={{ display: 'grid', gap: 6, fontWeight: 600, fontSize: '0.9rem' }}>
                    Tipo de tasa que tienes
                    <select
                        value={kind}
                        onChange={(e) => setKind(e.target.value as RateKind)}
                        style={{
                            font: 'inherit',
                            padding: '11px 12px',
                            border: '1.5px solid var(--line)',
                            borderRadius: 12,
                            background: '#fff',
                        }}
                    >
                        {ORDER.map((k) => (
                            <option key={k} value={k}>
                                {LABELS[k]}
                            </option>
                        ))}
                    </select>
                </label>
            </div>
            <dl
                style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10, margin: 0 }}
                aria-live="polite"
            >
                {ORDER.filter((k) => k !== kind).map((k) => (
                    <div key={k} style={{ background: 'var(--paper)', borderRadius: 12, padding: '12px 14px' }}>
                        <dt style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{LABELS[k]}</dt>
                        <dd
                            style={{
                                margin: 0,
                                fontFamily: 'var(--font-display)',
                                fontWeight: 800,
                                fontSize: '1.6rem',
                                color: 'var(--cobalt)',
                            }}
                        >
                            {value === undefined ? '—' : fmt(convertRate(value, kind, k))}
                        </dd>
                    </div>
                ))}
            </dl>
        </div>
    );
}
