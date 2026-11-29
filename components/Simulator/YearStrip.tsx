'use client';

import React from 'react';
import styles from './Simulator.module.css';

interface Props {
    baseMonths: number;
    newMonths: number;
    paidLabel: string;
    freedLabel: string;
}

/**
 * Un bloque por año del crédito original. Los años que siguen pagándose quedan en blanco;
 * los que el abono elimina se pintan como "años que recuperas". Un año parcial se rellena
 * en proporción a los meses.
 */
const YearStrip: React.FC<Props> = ({ baseMonths, newMonths, paidLabel, freedLabel }) => {
    const years = Math.ceil(baseMonths / 12);
    const blocks = Array.from({ length: years }, (_, i) => {
        const start = i * 12;
        const len = Math.min(12, baseMonths - start);
        const paid = Math.max(0, Math.min(len, newMonths - start));
        return { paidShare: paid / len };
    });

    return (
        <div className={styles.strip}>
            <div className={styles.stripBlocks} role="img" aria-label={`${paidLabel}: ${newMonths} / ${baseMonths}`}>
                {blocks.map((b, i) => (
                    <span key={i} className={styles.stripBlock}>
                        <span className={styles.stripPaid} style={{ width: `${b.paidShare * 100}%` }} />
                    </span>
                ))}
            </div>
            <div className={styles.stripLegend}>
                <span>
                    <i className={styles.legendPaid} /> {paidLabel}
                </span>
                <span>
                    <i className={styles.legendFreed} /> {freedLabel}
                </span>
            </div>
        </div>
    );
};

export default YearStrip;
