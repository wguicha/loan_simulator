import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Simulator from '@/components/Simulator/Simulator';
import SiteHeader from '@/components/Site/SiteHeader';
import SiteFooter from '@/components/Site/SiteFooter';
import { getDictionary, hreflangAlternates, isMarketId, MARKET_IDS, MARKETS, SITE_URL } from '@/lib/markets';
import styles from '@/components/Site/Site.module.css';
import { GUIDE_UI, guidesFor, type GuideMarket } from '@/lib/guides/registry';

export const dynamicParams = false;

export function generateStaticParams() {
    return MARKET_IDS.map((market) => ({ market }));
}

export function generateMetadata({ params }: { params: { market: string } }): Metadata {
    if (!isMarketId(params.market)) return {};
    const dict = getDictionary(params.market);
    const market = MARKETS[params.market];
    return {
        metadataBase: new URL(SITE_URL),
        title: dict.meta.title,
        description: dict.meta.description,
        alternates: { canonical: `/${market.id}`, languages: hreflangAlternates() },
        openGraph: {
            title: dict.meta.title,
            description: dict.meta.description,
            url: `/${market.id}`,
            siteName: 'loanprojections.com',
            locale: market.locale.replace('-', '_'),
            type: 'website',
        },
        icons: { icon: '/favicon.png' },
    };
}

export default function MarketPage({ params }: { params: { market: string } }) {
    if (!isMarketId(params.market)) notFound();
    const dict = getDictionary(params.market);

    const jsonLd = [
        {
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            name: dict.h1,
            url: `${SITE_URL}/${params.market}`,
            applicationCategory: 'FinanceApplication',
            operatingSystem: 'Any',
            inLanguage: MARKETS[params.market].locale,
            offers: { '@type': 'Offer', price: '0' },
        },
        {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: dict.faq.map(({ q, a }) => ({
                '@type': 'Question',
                name: q,
                acceptedAnswer: { '@type': 'Answer', text: a },
            })),
        },
    ];

    return (
        <>
            <SiteHeader slogan={dict.slogan} current={params.market} marketLabel={dict.marketLabel} />
            <main className={styles.main}>
                <Simulator marketId={params.market} dict={dict}>
                    <h1 className={styles.h1}>{dict.h1}</h1>
                    <p className={styles.intro}>{dict.intro}</p>
                    {params.market === 'co' && (
                        <p className={styles.introLink}>
                            <a href="/co/tasas-credito-hipotecario">Consulta las tasas hipotecarias por banco de este mes</a>
                        </p>
                    )}
                </Simulator>
                {guidesFor(params.market).length > 0 && (
                    <section className={styles.guides}>
                        <h2>{GUIDE_UI[params.market as GuideMarket].guides}</h2>
                        <ul>
                            {guidesFor(params.market).map((g) => (
                                <li key={g.slug}>
                                    <a href={`/${params.market}/${g.slug}`}>
                                        <strong>{g.title}</strong>
                                        <span>{g.description}</span>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
                <section className={styles.faq}>
                    <h2>{dict.faqTitle}</h2>
                    {dict.faq.map(({ q, a }) => (
                        <details key={q}>
                            <summary>
                                <h3>{q}</h3>
                            </summary>
                            <p>{a}</p>
                        </details>
                    ))}
                </section>
            </main>
            <SiteFooter contact={dict.footer.contact} phone={dict.footer.phone} disclaimer={dict.footer.disclaimer} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        </>
    );
}
