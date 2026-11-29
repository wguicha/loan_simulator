'use client';

import React from 'react';
import { NumericFormat } from 'react-number-format';
import type { MarketConfig } from '@/lib/markets';
import styles from './Simulator.module.css';

interface NumberFieldProps {
    id: string;
    label: string;
    value: number | undefined;
    onChange: (value: number | undefined) => void;
    market: MarketConfig;
    decimals?: number;
    suffix?: string;
    currency?: boolean;
    children?: React.ReactNode;
}

const NumberField: React.FC<NumberFieldProps> = ({ id, label, value, onChange, market, decimals = 0, suffix, currency, children }) => {
    const symbol = currency
        ? new Intl.NumberFormat(market.locale, { style: 'currency', currency: market.currency })
              .formatToParts(0)
              .find((p) => p.type === 'currency')?.value
        : undefined;
    return (
        <div className={styles.field}>
            <label htmlFor={id} className={styles.label}>
                {label}
            </label>
            <div className={styles.inputRow}>
                <NumericFormat
                    id={id}
                    className={styles.input}
                    value={value ?? ''}
                    onValueChange={(v) => onChange(v.floatValue)}
                    thousandSeparator={market.thousandSeparator}
                    decimalSeparator={market.decimalSeparator}
                    decimalScale={decimals}
                    allowNegative={false}
                    prefix={symbol ? `${symbol} ` : undefined}
                    suffix={suffix}
                    inputMode="decimal"
                />
                {children}
            </div>
        </div>
    );
};

export default NumberField;
