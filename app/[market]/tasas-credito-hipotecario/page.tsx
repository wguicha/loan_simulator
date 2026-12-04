import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import SiteHeader from '@/components/Site/SiteHeader';
import SiteFooter from '@/components/Site/SiteFooter';
import RatesTable from '@/components/Rates/RatesTable';
import RatesHistory from '@/components/Rates/RatesHistory';
import { getDictionary, SITE_URL } from '@/lib/markets';
import type { CoRatesFile, MonthData } from '@/lib/co-rates/aggregate';
import { MIN_LOANS } from '@/lib/co-rates/aggregate';
import ratesJson from '@/data/co-rates.json';
import { CO_GUIDES } from '@/lib/guides/co';
import site from '@/components/Site/Site.module.css';
import styles from '@/components/Rates/Rates.module.css';

const rates = ratesJson as CoRatesFile;
const PATH = '/co/tasas-credito-hipotecario';

export const dynamicParams = false;

export function generateStaticParams() {
    return [{ market: 'co' }];
}

const monthLabel = (m: string) => {
    const [y, mo] = m.split('-').map(Number);
    return new Date(Date.UTC(y, mo - 1, 15)).toLocaleDateString('es-CO', { month: 'long', year: 'numeric', timeZone: 'UTC' });
};
const dateLabel = (d: string) =>
    new Date(`${d}T12:00:00Z`).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const pct = (x: number) => `${x.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} %`;
const pp = (x: number) => `${x > 0 ? '+' : ''}${x.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} pp`;

function latest(): { current?: MonthData; previous?: MonthData } {
    const m = rates.months;
    return { current: m[m.length - 1], previous: m[m.length - 2] };
}

export function generateMetadata({ params }: { params: { market: string } }): Metadata {
    if (params.market !== 'co') return {};
    const { current } = latest();
    const when = current ? ` — ${monthLabel(current.month)}` : '';
    const description = current
        ? `Tasas de crédito hipotecario por banco en Colombia (${monthLabel(current.month)}): promedio ${pct(current.noVis?.weightedRate ?? 0)} EA No VIS y ${pct(
              current.vis?.weightedRate ?? 0,
          )} EA VIS en pesos. Datos de la Superfinanciera, actualizados cada semana.`
        : 'Tasas de crédito hipotecario por banco en Colombia con datos de la Superintendencia Financiera.';
    return {
        metadataBase: new URL(SITE_URL),
        title: `Tasas de crédito hipotecario por banco en Colombia${when}`,
        description,
        alternates: { canonical: PATH },
        openGraph: { title: `Tasas de crédito hipotecario en Colombia${when}`, description, url: PATH, locale: 'es_CO', type: 'article' },
        icons: { icon: '/favicon.png' },
        robots: current ? undefined : { index: false },
    };
}

export default function RatesPage({ params }: { params: { market: string } }) {
    if (params.market !== 'co') notFound();
    const dict = getDictionary('co');
    const { current, previous } = latest();

    const lowest = (key: 'noVis' | 'vis') => current?.[key]?.entities[0];
    const change = (key: 'noVis' | 'vis') =>
        current?.[key] && previous?.[key] ? current[key]!.weightedRate - previous[key]!.weightedRate : undefined;

    const jsonLd = current && {
        '@context': 'https://schema.org',
        '@type': 'Dataset',
        name: 'Tasas de crédito hipotecario por entidad en Colombia (VIS y No VIS, pesos)',
        description:
            'Tasa efectiva anual promedio ponderada por monto desembolsado, por entidad y mes, para adquisición de vivienda VIS y No VIS en pesos. Calculada a partir del formato 414 de la Superintendencia Financiera de Colombia.',
        url: `${SITE_URL}${PATH}`,
        inLanguage: 'es-CO',
        spatialCoverage: 'Colombia',
        temporalCoverage: `${rates.months[0].month}/${current.month}`,
        dateModified: rates.generatedAt || undefined,
        isBasedOn: rates.source.url,
        creator: { '@type': 'Organization', name: 'loanprojections.com', url: SITE_URL },
        variableMeasured: ['Tasa efectiva anual ponderada (%)', 'Monto desembolsado (COP)', 'Número de créditos'],
    };

    return (
        <>
            <SiteHeader slogan={dict.slogan} current="co" marketLabel={dict.marketLabel} />
            <main className={site.main}>
                <div className={styles.band}>
                    <h1 className={site.h1}>Tasas de crédito hipotecario en Colombia{current ? `, ${monthLabel(current.month)}` : ''}</h1>
                    {current ? (
                        <>
                            <p className={site.intro}>
                                En {monthLabel(current.month)}, la tasa promedio ponderada de los créditos de vivienda desembolsados en
                                pesos fue {pct(current.noVis?.weightedRate ?? 0)} EA para vivienda No VIS y{' '}
                                {pct(current.vis?.weightedRate ?? 0)} EA para VIS, según la Superintendencia Financiera. La más baja en No
                                VIS fue {lowest('noVis')?.entity} ({pct(lowest('noVis')?.rate ?? 0)}) y en VIS, {lowest('vis')?.entity} (
                                {pct(lowest('vis')?.rate ?? 0)}).
                            </p>
                            <div className={styles.stats}>
                                {(['noVis', 'vis'] as const).map((k) => (
                                    <div key={k} className={styles.stat}>
                                        <span className={styles.statLabel}>Promedio {k === 'noVis' ? 'No VIS' : 'VIS'}</span>
                                        <span className={styles.statValue}>{pct(current[k]?.weightedRate ?? 0)}</span>
                                        {change(k) !== undefined && (
                                            <span className={styles.statChange}>
                                                {pp(change(k)!)} vs. {monthLabel(previous!.month)}
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : (
                        <p className={site.intro}>Estamos cargando los datos de la Superintendencia Financiera. Vuelve en unos minutos.</p>
                    )}
                </div>

                {current && (
                    <div className={styles.grid}>
                        <RatesTable current={current} previous={previous} monthLabel={monthLabel(current.month)} />

                        <section className={styles.card}>
                            <h2 className={styles.h2}>Promedio ponderado, últimos {rates.months.length} meses</h2>
                            <RatesHistory months={rates.months} />
                        </section>

                        <section className={styles.card}>
                            <h2 className={styles.h2}>Cómo se calcula</h2>
                            <ul className={styles.method}>
                                <li>
                                    Fuente: Superintendencia Financiera de Colombia, formato 414 «Tasas de interés activas por tipo de
                                    crédito», publicado en{' '}
                                    <a href="https://www.datos.gov.co/d/qzsc-9esp" target="_blank" rel="noopener noreferrer">
                                        datos.gov.co (últimos dos meses)
                                    </a>{' '}
                                    y{' '}
                                    <a href="https://www.datos.gov.co/d/w9zh-vetq" target="_blank" rel="noopener noreferrer">
                                        datos.gov.co (histórico)
                                    </a>
                                    .
                                </li>
                                <li>
                                    Productos: adquisición de vivienda VIS y No VIS con colocación en pesos. No incluye leasing
                                    habitacional, créditos en UVR ni libranza.
                                </li>
                                <li>Tasa: efectiva anual, promedio ponderado por el monto desembolsado en el mes.</li>
                                <li>
                                    La tabla muestra entidades con al menos {MIN_LOANS} créditos en el mes; el promedio del sistema incluye
                                    a todas.
                                </li>
                                <li>
                                    El mes en curso no se muestra hasta completarse. Último corte semanal disponible:{' '}
                                    {rates.lastCutoff ? dateLabel(rates.lastCutoff) : '—'}. Los datos se actualizan automáticamente cada
                                    semana.
                                </li>
                            </ul>
                            <p className={styles.warning}>
                                Son tasas promedio de créditos ya desembolsados, no ofertas. La tasa que te ofrezcan depende de tu perfil,
                                el plazo y el monto, y las condiciones de cada entidad pueden cambiar. Confirma con la entidad antes de
                                decidir.
                            </p>
                        </section>

                        <section className={styles.card}>
                            <h2 className={styles.h2}>Guías para pagar menos intereses</h2>
                            <ul className={styles.method}>
                                {CO_GUIDES.map((g) => (
                                    <li key={g.slug}>
                                        <a href={`/co/${g.slug}`}>{g.title}</a>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    </div>
                )}
            </main>
            <SiteFooter contact={dict.footer.contact} phone={dict.footer.phone} disclaimer={dict.footer.disclaimer} />
            {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />}
        </>
    );
}
