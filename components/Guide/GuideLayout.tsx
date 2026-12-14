import type { ReactNode } from 'react';
import Link from 'next/link';
import SiteHeader from '@/components/Site/SiteHeader';
import SiteFooter from '@/components/Site/SiteFooter';
import { getDictionary, MARKETS, SITE_URL } from '@/lib/markets';
import { AUTHOR } from '@/lib/guides/co';
import { findGuide, GUIDE_UI, guideDateLabel, guidesFor, type GuideMarket } from '@/lib/guides/registry';
import site from '@/components/Site/Site.module.css';
import styles from './Guide.module.css';

export interface Source {
    label: string;
    url: string;
}

interface Props {
    /** Mercado de la guía; define idioma, rutas y guías relacionadas. */
    market?: GuideMarket;
    slug: string;
    /** Primer párrafo: la respuesta directa, con cifras. */
    lead: ReactNode;
    children: ReactNode;
    faq?: { q: string; a: string }[];
    sources: Source[];
    /** Pasos para el marcado HowTo (opcional). */
    howTo?: { name: string; text: string }[];
    cta?: { href: string; label: string };
}

export default function GuideLayout({ market = 'co', slug, lead, children, faq = [], sources, howTo, cta }: Props) {
    const dict = getDictionary(market);
    const ui = GUIDE_UI[market];
    const lang = MARKETS[market].locale;
    const meta = findGuide(market, slug)!;
    const url = `${SITE_URL}/${market}/${slug}`;
    const related = guidesFor(market).filter((g) => g.slug !== slug);

    const jsonLd: object[] = [
        {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: meta.title,
            description: meta.description,
            inLanguage: lang,
            url,
            dateModified: meta.updated,
            author: { '@type': 'Person', name: AUTHOR.name, url: AUTHOR.url, description: ui.authorBio },
            publisher: { '@type': 'Organization', name: 'loanprojections.com', url: SITE_URL },
        },
    ];
    if (faq.length)
        jsonLd.push({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faq.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
        });
    if (howTo)
        jsonLd.push({
            '@context': 'https://schema.org',
            '@type': 'HowTo',
            name: meta.title,
            inLanguage: lang,
            step: howTo.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.name, text: s.text })),
        });

    return (
        <>
            <SiteHeader slogan={dict.slogan} current={market} marketLabel={dict.marketLabel} />
            <main className={site.main}>
                <div className={styles.band}>
                    <nav className={styles.crumbs} aria-label={ui.crumbsLabel}>
                        <Link href={`/${market}`}>{ui.simulator}</Link> / <span>{ui.guides}</span>
                    </nav>
                    <h1 className={styles.h1}>{meta.title}</h1>
                    <div className={styles.lead}>{lead}</div>
                    <p className={styles.byline}>
                        {ui.by}{' '}
                        <a href={AUTHOR.url} target="_blank" rel="noopener noreferrer author">
                            {AUTHOR.name}
                        </a>
                        . {ui.updated} {guideDateLabel(market, meta.updated)}.
                    </p>
                </div>

                <div className={styles.layout}>
                    <article className={styles.article}>
                        {children}

                        {faq.length > 0 && (
                            <section>
                                <h2>{ui.faq}</h2>
                                {faq.map(({ q, a }) => (
                                    <div key={q} className={styles.qa}>
                                        <h3>{q}</h3>
                                        <p>{a}</p>
                                    </div>
                                ))}
                            </section>
                        )}

                        <section className={styles.sources}>
                            <h2>{ui.sources}</h2>
                            <ul>
                                {sources.map((s) => (
                                    <li key={s.url}>
                                        <a href={s.url} target="_blank" rel="noopener noreferrer">
                                            {s.label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                            <p className={styles.warning}>{ui.warning}</p>
                            <p className={styles.author}>
                                <strong>{AUTHOR.name}</strong>. {ui.authorBio}
                            </p>
                        </section>
                    </article>

                    <aside className={styles.aside}>
                        {cta && (
                            // Los enlaces al simulador con parámetros no se siguen: su canonical es la página del simulador.
                            <a className={styles.cta} href={cta.href} rel={cta.href.includes('?') ? 'nofollow' : undefined}>
                                {cta.label}
                            </a>
                        )}
                        {market === 'co' && (
                            <a className={styles.asideLink} href="/co/tasas-credito-hipotecario">
                                Tasas hipotecarias por banco este mes
                            </a>
                        )}
                        {related.length > 0 && <h2 className={styles.asideTitle}>{ui.otherGuides}</h2>}
                        <ul className={styles.related}>
                            {related.map((g) => (
                                <li key={g.slug}>
                                    <Link href={`/${market}/${g.slug}`}>{g.title}</Link>
                                </li>
                            ))}
                        </ul>
                    </aside>
                </div>
            </main>
            <SiteFooter contact={dict.footer.contact} phone={dict.footer.phone} disclaimer={dict.footer.disclaimer} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        </>
    );
}
