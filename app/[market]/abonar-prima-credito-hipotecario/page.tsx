import { notFound } from 'next/navigation';
import GuideLayout from '@/components/Guide/GuideLayout';
import styles from '@/components/Guide/Guide.module.css';
import { cop, copM, duration, EXAMPLE, monthLabel, pct, referenceRate, scenario } from '@/lib/guides/co';
import { coOnlyParams, guideMetadata } from '@/lib/guides/metadata';
import { simulatorHref } from '@/lib/simulator-link';

const SLUG = 'abonar-prima-credito-hipotecario';
export const dynamicParams = false;
export const generateStaticParams = coOnlyParams;
export const generateMetadata = ({ params }: { params: { market: string } }) => guideMetadata(params.market, SLUG);

export default function Page({ params }: { params: { market: string } }) {
    if (params.market !== 'co') notFound();
    const { rate, month } = referenceRate();
    const base = scenario();
    // Prima semestral = 15 días de salario (medio salario por semestre).
    const salaries = [2_000_000, 3_000_000, 6_000_000];
    const rows = salaries.map((salary) => {
        const prima = salary / 2;
        const s = scenario({ periodic: { amount: prima, everyMonths: 6 } });
        return { salary, prima, ...s };
    });
    const mid = rows[1];
    const decemberOnly = scenario({ periodic: { amount: mid.prima, everyMonths: 12 } });

    return (
        <GuideLayout
            slug={SLUG}
            lead={
                <p>
                    Si ganas {copM(mid.salary)} y abonas tu prima ({cop(mid.prima)} en junio y en diciembre) a un crédito de{' '}
                    {copM(EXAMPLE.principal)} a {EXAMPLE.years} años con la tasa promedio actual ({pct(rate)} EA), terminas de pagar{' '}
                    <strong>{duration(mid.monthsSaved)} antes</strong> y te ahorras <strong>{copM(mid.interestSaved)} en intereses</strong>,
                    siempre que el banco aplique el abono a reducir el plazo.
                </p>
            }
            cta={{
                href: simulatorHref('co', { tasa: rate, monto: EXAMPLE.principal, plazo: EXAMPLE.years, periodico: mid.prima, cada: 6 }),
                label: 'Simula tu prima con tus cifras',
            }}
            faq={[
                {
                    q: '¿Cuándo pagan la prima en Colombia?',
                    a: 'La prima de servicios equivale a 30 días de salario por año y se paga en dos partes: a más tardar el 30 de junio y el 20 de diciembre (artículo 306 del Código Sustantivo del Trabajo).',
                },
                {
                    q: '¿El banco me puede cobrar por abonar la prima a mi crédito de vivienda?',
                    a: 'No. La Ley 546 de 1999 permite prepagar el crédito de vivienda total o parcialmente sin penalidad, y el deudor elige si el abono reduce el plazo o la cuota.',
                },
                {
                    q: '¿Puedo usar las cesantías para abonar al crédito hipotecario?',
                    a: 'Sí. Se puede hacer un retiro parcial de cesantías para abonar a un crédito hipotecario sobre tu vivienda. Necesitas la autorización del empleador y la certificación del crédito; los requisitos exactos dependen del fondo.',
                },
            ]}
            sources={[
                {
                    label: 'Código Sustantivo del Trabajo, artículo 306: fechas de pago de la prima (Forvis Mazars)',
                    url: 'https://www.forvismazars.com/co/es/acerca-de-nosotros/noticias-publicaciones-y-media/nuestras-publicaciones/outsourcing/prima-legal-de-servicios-2026',
                },
                {
                    label: 'Ley 546 de 1999: prepago sin penalidad (Superintendencia Financiera)',
                    url: 'https://www.superfinanciera.gov.co/publicaciones/18864/normativaconceptos-y-jurisprudencia-conceptoshistorico-doctrina-y-conceptos-anteriores-superintendencias-bancaria-y-de-valores-doctrinas-y-conceptos-financieros-indice-general-creditos-de-vivienda-18864',
                },
                {
                    label: 'Retiro de cesantías para abonar al crédito hipotecario (Portafolio)',
                    url: 'https://www.portafolio.co/mis-finanzas/retiro-de-cesantias-requisitos-para-solicitarlo-576788',
                },
                {
                    label: `Tasa promedio de ${monthLabel(month)}: Superintendencia Financiera, formato 414`,
                    url: 'https://www.datos.gov.co/d/qzsc-9esp',
                },
            ]}
        >
            <h2>Cuánto ahorras según tu salario</h2>
            <p>
                La prima equivale a medio salario por semestre. Estos son los resultados de abonarla completa, dos veces al año, a un
                crédito de {copM(EXAMPLE.principal)} a {EXAMPLE.years} años al {pct(rate)} EA, con cuota de {cop(base.base.initialPayment)}.
                Sin abonos pagarías {copM(base.base.totalInterest)} en intereses.
            </p>
            <div className={styles.tableWrap}>
                <table>
                    <thead>
                        <tr>
                            <th>Salario</th>
                            <th>Prima por semestre</th>
                            <th>Terminas de pagar en</th>
                            <th>Tiempo ahorrado</th>
                            <th>Intereses ahorrados</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((r) => (
                            <tr key={r.salary} className={r === mid ? styles.highlight : undefined}>
                                <td>{cop(r.salary)}</td>
                                <td>{cop(r.prima)}</td>
                                <td>{duration(r.res.months)}</td>
                                <td>{duration(r.monthsSaved)}</td>
                                <td>{copM(r.interestSaved)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <p>
                Con un salario de {copM(mid.salary)} abonas en total {copM(mid.res.totalExtra)} durante la vida del crédito y te ahorras{' '}
                {copM(mid.interestSaved)} en intereses: por cada peso abonado dejas de pagar{' '}
                {(mid.interestSaved / mid.res.totalExtra).toLocaleString('es-CO', { maximumFractionDigits: 1 })} pesos de intereses.
            </p>

            <h2>Por qué la prima rinde tanto</h2>
            <p>
                En los primeros años casi toda la cuota se va en intereses. Un abono extraordinario va completo a capital, así que reduce el
                saldo sobre el que se calculan los intereses de todos los meses siguientes. Por eso cada abono temprano vale más que uno al
                final del crédito.
            </p>
            <div className={styles.callout}>
                Si solo abonas la prima de diciembre ({cop(mid.prima)} una vez al año), igual terminas {duration(decemberOnly.monthsSaved)}{' '}
                antes y te ahorras {copM(decemberOnly.interestSaved)}.
            </div>

            <h2>Cómo hacerlo bien</h2>
            <ol>
                <li>
                    Antes de abonar, pide por escrito que el abono se aplique a reducir el plazo. Si no lo pides, algunos bancos reducen la
                    cuota.
                </li>
                <li>Haz el abono como pago extraordinario a capital, no como adelanto de cuotas.</li>
                <li>Pide el nuevo plan de pagos y revisa que el número de cuotas haya bajado.</li>
            </ol>
            <p>
                En la guía <a href="/co/carta-abono-a-capital">cómo pedirle al banco un abono a capital</a> encuentras una carta modelo. Si
                dudas entre plazo y cuota, mira la comparación en{' '}
                <a href="/co/abono-a-capital-plazo-o-cuota">reducir plazo o reducir cuota</a>.
            </p>

            <h2>Antes de abonar, revisa esto</h2>
            <ul>
                <li>Ten un fondo de emergencia. Lo que abonas al crédito no lo puedes recuperar si lo necesitas después.</li>
                <li>
                    Si tienes deudas más caras (tarjeta de crédito, libre inversión), suele convenir pagarlas primero: su tasa es mayor que
                    la del crédito hipotecario.
                </li>
                <li>
                    Si tu crédito tiene beneficio de cobertura de tasa (FRECH), pregunta al banco cómo lo afecta un abono antes de hacerlo.
                </li>
            </ul>
        </GuideLayout>
    );
}
