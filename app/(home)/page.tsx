import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import SiteHeader from '@/components/Site/SiteHeader';
import SiteFooter from '@/components/Site/SiteFooter';
import { getDictionary, hreflangAlternates, MARKET_IDS, MARKETS, SITE_URL } from '@/lib/markets';
import styles from '@/components/Site/Site.module.css';

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title: 'Loan Projections — Mortgage extra payment calculator',
    description:
        'Mortgage calculators with extra payments for Colombia, Portugal, Spain and the United States. See how much time and interest you save.',
    alternates: { canonical: '/', languages: hreflangAlternates() },
    icons: { icon: '/favicon.png' },
};

/**
 * Página x-default: los navegadores con Accept-Language reconocido se redirigen a su
 * mercado en middleware.ts; el resto (incluidos los rastreadores) ve este selector.
 */
export default function Home() {
    return (
        <>
            <SiteHeader slogan="Dare to be financially different" marketLabel="Country" />
            <main className={styles.main}>
                <div className={styles.chooserBand}>
                    <h1 className={styles.h1}>Mortgage extra payment calculator</h1>
                    <p className={styles.intro}>
                        See how many years and how much interest you save by paying extra on your mortgage. Choose your country:
                    </p>
                    <div className={styles.chooser}>
                        {MARKET_IDS.map((id) => {
                            const dict = getDictionary(id);
                            return (
                                <Link key={id} href={`/${id}`} hrefLang={MARKETS[id].locale} className={styles.chooserCard}>
                                    <strong>
                                        <Image src={MARKETS[id].flag} alt="" width={22} height={15} />
                                        {MARKETS[id].name}
                                    </strong>
                                    <span>{dict.h1}</span>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </main>
            <SiteFooter contact="Contact" phone="Phone" />
        </>
    );
}
