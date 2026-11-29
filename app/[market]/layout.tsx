import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { isMarketId, MARKETS } from '@/lib/markets';
import '../../styles/globals.css';

export default function MarketLayout({ children, params }: { children: ReactNode; params: { market: string } }) {
    if (!isMarketId(params.market)) notFound();
    return (
        <html lang={MARKETS[params.market].locale}>
            <body>{children}</body>
        </html>
    );
}
