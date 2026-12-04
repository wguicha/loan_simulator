import { notFound } from 'next/navigation';
import GuideLayout from '@/components/Guide/GuideLayout';
import RateConverter from '@/components/Guide/RateConverter';
import styles from '@/components/Guide/Guide.module.css';
import { cop, monthLabel, pct, referenceRate } from '@/lib/guides/co';
import { coOnlyParams, guideMetadata } from '@/lib/guides/metadata';
import { convertRate, fixedPayment, toMonthlyRate } from '@/lib/engine/rates';
import { simulatorHref } from '@/lib/simulator-link';

const SLUG = 'convertir-tasa-ea-a-mensual';
export const dynamicParams = false;
export const generateStaticParams = coOnlyParams;
export const generateMetadata = ({ params }: { params: { market: string } }) => guideMetadata(params.market, SLUG);

const TABLE = [10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 24];
const p4 = (x: number) => pct(x, 4);

export default function Page({ params }: { params: { market: string } }) {
    if (params.market !== 'co') notFound();
    const { rate, month } = referenceRate();
    const mv = convertRate(rate, 'effectiveAnnual', 'monthly');
    const nmv = convertRate(rate, 'effectiveAnnual', 'nominalAnnual');
    // Error típico: dividir la EA entre 12.
    const wrongMv = rate / 12;
    const principal = 200_000_000;
    const right = fixedPayment(principal, toMonthlyRate(rate, 'effectiveAnnual'), 240);
    const wrong = fixedPayment(principal, wrongMv / 100, 240);

    return (
        <GuideLayout
            slug={SLUG}
            lead={
                <p>
                    Para pasar de tasa efectiva anual a mensual se usa <strong>(1 + EA)^(1/12) − 1</strong>, no EA ÷ 12. Por ejemplo, la
                    tasa promedio de vivienda de {monthLabel(month)}, {pct(rate)} EA, equivale a <strong>{p4(mv)} mes vencido</strong> y a{' '}
                    {p4(nmv)} nominal anual mes vencido.
                </p>
            }
            cta={{ href: simulatorHref('co', { tasa: rate }), label: 'Usa esta tasa en el simulador' }}
            faq={[
                {
                    q: '¿Por qué no se puede dividir la tasa EA entre 12?',
                    a: 'Porque la tasa efectiva anual ya incluye la capitalización mensual de los intereses. Dividirla entre 12 da una tasa mensual mayor a la real y una cuota más alta de la que cobra el banco.',
                },
                {
                    q: '¿Qué tasa debo comparar entre bancos?',
                    a: 'La efectiva anual (EA), porque incluye la capitalización y permite comparar créditos con distintas formas de pago. Para un costo total, pide también los seguros y comisiones.',
                },
                {
                    q: '¿Qué significa MV y NMV en mi extracto?',
                    a: 'MV es la tasa mensual que se aplica cada mes al saldo (mes vencido). NMV es esa misma tasa multiplicada por 12, expresada como anual nominal.',
                },
            ]}
            sources={[
                {
                    label: `Tasa promedio de ${monthLabel(month)}: Superintendencia Financiera, formato 414`,
                    url: 'https://www.datos.gov.co/d/qzsc-9esp',
                },
                {
                    label: 'Tasas de crédito hipotecario por banco este mes',
                    url: 'https://www.loanprojections.com/co/tasas-credito-hipotecario',
                },
            ]}
        >
            <h2>Calculadora</h2>
            <p>Escribe tu tasa y elige qué tipo de tasa es. Verás las otras dos equivalentes.</p>
            <RateConverter initial={rate} />

            <h2>Las fórmulas</h2>
            <div className={styles.formula}>
                Mensual (MV) = (1 + EA)^(1/12) − 1
                <br />
                Nominal anual (NMV) = MV × 12
                <br />
                Efectiva anual (EA) = (1 + MV)^12 − 1
            </div>
            <p>
                Las tasas van en decimales dentro de la fórmula: {pct(rate)} se escribe{' '}
                {(rate / 100).toLocaleString('es-CO', { maximumFractionDigits: 4 })}. En Excel o Google Sheets:{' '}
                <code>=(1+{(rate / 100).toFixed(4)})^(1/12)-1</code>.
            </p>

            <h2>Tabla de equivalencias</h2>
            <div className={styles.tableWrap}>
                <table>
                    <thead>
                        <tr>
                            <th>Efectiva anual (EA)</th>
                            <th>Mes vencido (MV)</th>
                            <th>Nominal anual (NMV)</th>
                        </tr>
                    </thead>
                    <tbody>
                        {TABLE.map((ea) => (
                            <tr key={ea}>
                                <td>{pct(ea)}</td>
                                <td>{p4(convertRate(ea, 'effectiveAnnual', 'monthly'))}</td>
                                <td>{p4(convertRate(ea, 'effectiveAnnual', 'nominalAnnual'))}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <h2>El error de dividir entre 12</h2>
            <p>
                Si divides {pct(rate)} entre 12 obtienes {p4(wrongMv)} mensual, más que el {p4(mv)} real. En un crédito de $200 millones a
                20 años, eso da una cuota de {cop(wrong)} en lugar de {cop(right)}: {cop(wrong - right)} más al mes. Si tu cálculo no
                coincide con el del banco, revisa primero esta conversión.
            </p>
        </GuideLayout>
    );
}
