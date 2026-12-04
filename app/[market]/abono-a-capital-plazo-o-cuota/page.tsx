import { notFound } from 'next/navigation';
import GuideLayout from '@/components/Guide/GuideLayout';
import styles from '@/components/Guide/Guide.module.css';
import { cop, copM, duration, EXAMPLE, monthLabel, pct, referenceRate, scenario } from '@/lib/guides/co';
import { coOnlyParams, guideMetadata } from '@/lib/guides/metadata';
import { simulatorHref } from '@/lib/simulator-link';

const SLUG = 'abono-a-capital-plazo-o-cuota';
export const dynamicParams = false;
export const generateStaticParams = coOnlyParams;
export const generateMetadata = ({ params }: { params: { market: string } }) => guideMetadata(params.market, SLUG);

const LUMP = 10_000_000;
const MONTHLY = 200_000;

export default function Page({ params }: { params: { market: string } }) {
    if (params.market !== 'co') notFound();
    const { rate, month } = referenceRate();
    const lumpExtras = { lumpSum: { amount: LUMP, month: 12 } };
    const term = scenario(lumpExtras, 'reduceTerm');
    const pay = scenario(lumpExtras, 'reducePayment');
    const ratio = term.interestSaved / pay.interestSaved;
    const monthlyDrop = term.base.initialPayment - pay.res.rows[12].payment;

    const mTerm = scenario({ monthlyAmount: MONTHLY }, 'reduceTerm');
    const mPay = scenario({ monthlyAmount: MONTHLY }, 'reducePayment');

    return (
        <GuideLayout
            slug={SLUG}
            lead={
                <p>
                    Reducir el plazo ahorra mucho más. Si haces un único abono de {copM(LUMP)} al cumplir el primer año de un crédito de{' '}
                    {copM(EXAMPLE.principal)} a {EXAMPLE.years} años ({pct(rate)} EA), abonar a plazo te ahorra{' '}
                    <strong>{copM(term.interestSaved)}</strong> en intereses y {duration(term.monthsSaved)}; abonar a cuota te ahorra{' '}
                    <strong>{copM(pay.interestSaved)}</strong> y baja la cuota en {cop(monthlyDrop)} al mes. Es{' '}
                    {ratio.toLocaleString('es-CO', { maximumFractionDigits: 1 })} veces más ahorro a plazo.
                </p>
            }
            cta={{
                href: simulatorHref('co', { tasa: rate, monto: EXAMPLE.principal, plazo: EXAMPLE.years, unico: LUMP, mes: 12 }),
                label: 'Compara plazo y cuota con tus cifras',
            }}
            faq={[
                {
                    q: '¿Quién decide si el abono reduce el plazo o la cuota?',
                    a: 'Tú. En los créditos de vivienda la Ley 546 de 1999 permite prepagar sin penalidad y el deudor elige si el abono disminuye el valor de la cuota o el plazo. Hazlo por escrito, porque algunos bancos aplican la reducción de cuota por defecto.',
                },
                {
                    q: '¿Reducir la cuota es una mala decisión?',
                    a: 'No necesariamente. Si tu presupuesto está apretado o esperas una baja de ingresos, una cuota menor reduce el riesgo de atrasarte. Solo ten en cuenta que el ahorro en intereses es menor.',
                },
                {
                    q: '¿Puedo combinar las dos opciones?',
                    a: 'Sí. Cada abono es una solicitud distinta: puedes aplicar unos a plazo y otros a cuota según tu situación en cada momento.',
                },
            ]}
            sources={[
                {
                    label: 'Ley 546 de 1999: prepago y elección de plazo o cuota (Superintendencia Financiera)',
                    url: 'https://www.superfinanciera.gov.co/publicaciones/18864/normativaconceptos-y-jurisprudencia-conceptoshistorico-doctrina-y-conceptos-anteriores-superintendencias-bancaria-y-de-valores-doctrinas-y-conceptos-financieros-indice-general-creditos-de-vivienda-18864',
                },
                {
                    label: 'Ley 2032 de 2020: pago anticipado y elección de plazo o cuota',
                    url: 'https://encolombia.com/derecho/leyes/pago-anticipado-creditos/',
                },
                {
                    label: 'Abono a capital: disminuir plazo o cuota (Gerencie.com)',
                    url: 'https://www.gerencie.com/abono-a-capital-disminuir-plazo-o-cuota.html',
                },
                {
                    label: `Tasa promedio de ${monthLabel(month)}: Superintendencia Financiera, formato 414`,
                    url: 'https://www.datos.gov.co/d/qzsc-9esp',
                },
            ]}
        >
            <h2>La diferencia, con un abono único</h2>
            <p>
                Crédito de {copM(EXAMPLE.principal)} a {EXAMPLE.years} años al {pct(rate)} EA, cuota de {cop(term.base.initialPayment)}. En
                el mes 12 abonas {copM(LUMP)}:
            </p>
            <div className={styles.tableWrap}>
                <table>
                    <thead>
                        <tr>
                            <th />
                            <th>Sin abono</th>
                            <th>Abono a plazo</th>
                            <th>Abono a cuota</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Plazo real</td>
                            <td>{duration(term.base.months)}</td>
                            <td>{duration(term.res.months)}</td>
                            <td>{duration(pay.res.months)}</td>
                        </tr>
                        <tr>
                            <td>Cuota después del abono</td>
                            <td>{cop(term.base.initialPayment)}</td>
                            <td>{cop(term.res.rows[12].payment)}</td>
                            <td>{cop(pay.res.rows[12].payment)}</td>
                        </tr>
                        <tr>
                            <td>Intereses totales</td>
                            <td>{copM(term.base.totalInterest)}</td>
                            <td>{copM(term.res.totalInterest)}</td>
                            <td>{copM(pay.res.totalInterest)}</td>
                        </tr>
                        <tr className={styles.highlight}>
                            <td>Ahorro en intereses</td>
                            <td>—</td>
                            <td>{copM(term.interestSaved)}</td>
                            <td>{copM(pay.interestSaved)}</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <h2>Por qué abonar a plazo ahorra más</h2>
            <p>
                Cuando reduces el plazo sigues pagando la misma cuota, pero sobre un saldo menor: cada mes una parte mayor de la cuota va a
                capital y el crédito se acaba antes. Los meses que desaparecen al final eran casi todo intereses.
            </p>
            <p>
                Cuando reduces la cuota, el banco recalcula la cuota para el mismo número de meses. Pagas menos cada mes, pero durante el
                mismo tiempo, y la deuda baja al mismo ritmo de antes.
            </p>

            <h2>Si abonas todos los meses</h2>
            <p>
                Con {cop(MONTHLY)} extra cada mes, abonar a plazo te ahorra {copM(mTerm.interestSaved)} y terminas{' '}
                {duration(mTerm.monthsSaved)} antes. Abonar a cuota te ahorra {copM(mPay.interestSaved)} y la cuota baja poco a poco:
                después de un año queda en {cop(mPay.res.paymentAfterYear)}.
            </p>

            <h2>Cuándo conviene reducir la cuota</h2>
            <ul>
                <li>Tu cuota pesa demasiado en tu presupuesto y quieres margen cada mes.</li>
                <li>Esperas una baja de ingresos (cambio de trabajo, licencia, jubilación).</li>
                <li>Prefieres liquidez mensual a terminar antes, por ejemplo para ahorrar o invertir esa diferencia.</li>
            </ul>
            <p>
                En los demás casos, reducir el plazo es la opción que más dinero ahorra. Para pedírselo al banco, usa la{' '}
                <a href="/co/carta-abono-a-capital">carta modelo de abono a capital</a>.
            </p>
        </GuideLayout>
    );
}
