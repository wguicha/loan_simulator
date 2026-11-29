import Image from 'next/image';
import Link from 'next/link';
import { MARKET_IDS, MARKETS, type MarketId } from '@/lib/markets';
import styles from './Site.module.css';

interface Props {
    slogan: string;
    current?: MarketId;
    marketLabel: string;
}

export default function SiteHeader({ slogan, current, marketLabel }: Props) {
    return (
        <header className={styles.header}>
            <div className={styles.headerInner}>
                <Link href="/" className={styles.brand}>
                    loanprojections<span>.com</span>
                </Link>
                <p className={styles.slogan}>{slogan}</p>
                <nav aria-label={marketLabel} className={styles.markets}>
                    {MARKET_IDS.map((id) => (
                        <Link
                            key={id}
                            href={`/${id}`}
                            hrefLang={MARKETS[id].locale}
                            className={`${styles.market} ${id === current ? styles.marketActive : ''}`}
                            aria-current={id === current ? 'page' : undefined}
                            title={MARKETS[id].name}
                        >
                            <Image src={MARKETS[id].flag} alt="" width={22} height={15} />
                            <span>{id.toUpperCase()}</span>
                        </Link>
                    ))}
                </nav>
            </div>
        </header>
    );
}
