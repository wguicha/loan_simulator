'use client';

import { useState } from 'react';

interface Props {
    text: string;
}

/** Bloque de texto con botón para copiarlo (carta modelo). */
export default function CopyBlock({ text }: Props) {
    const [copied, setCopied] = useState(false);
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
        } catch {
            setCopied(false);
        }
    };
    return (
        <div style={{ position: 'relative', margin: '8px 0 18px' }}>
            <pre
                style={{
                    whiteSpace: 'pre-wrap',
                    background: '#fff',
                    border: '1px solid var(--line)',
                    borderRadius: 14,
                    padding: '18px 18px 56px',
                    fontFamily: 'var(--font-body)',
                    fontSize: '0.95rem',
                    lineHeight: 1.6,
                    color: 'var(--ink)',
                }}
            >
                {text}
            </pre>
            <button
                type="button"
                onClick={copy}
                style={{
                    position: 'absolute',
                    right: 14,
                    bottom: 14,
                    font: 'inherit',
                    fontWeight: 600,
                    fontSize: '0.9rem',
                    border: 'none',
                    borderRadius: 999,
                    padding: '9px 16px',
                    background: copied ? '#1f7a4d' : 'var(--ink)',
                    color: '#fff',
                    cursor: 'pointer',
                }}
                aria-live="polite"
            >
                {copied ? 'Carta copiada' : 'Copiar carta'}
            </button>
        </div>
    );
}
