import { notFound } from 'next/navigation';
import Link from 'next/link';
import GuideLayout from '@/components/Guide/GuideLayout';
import AbonoCalculator from '@/components/Guide/AbonoCalculator';
import styles from '@/components/Guide/Guide.module.css';
import { cop, copM, duration, EXAMPLE, monthLabel, pct, referenceRate, scenario } from '@/lib/guides/co';
import { coOnlyParams, guideMetadata } from '@/lib/guides/metadata';
import { simulatorHref } from '@/lib/simulator-link';

const SLUG = 'que-es-abono-a-capital';
export const dynamicParams = false;
export const generateStaticParams = coOnlyParams;
export const generateMetadata = ({ params }: { params: { market: string } }) => guideMetadata(params.market, SLUG);

const LUMP = 5_000_000;

export default function Page({ params }: { params: { market: string } }) {
    if (params.market !== 'co') notFound();
    const { rate, month } = referenceRate();
    const lump = scenario({ lumpSum: { amount: LUMP, month: 1 } }, 'reduceTerm');
    const first = lump.base.rows[0];
    const interestShare = first.interest / first.payment;

    return (
        <GuideLayout
            slug={SLUG}
            lead={
                <p>
                    Un abono a capital es un pago adicional a tu cuota que se descuenta completo del saldo que debes, sin pasar por
                    intereses. Como el banco cobra intereses sobre ese saldo, cada peso abonado deja de generar intereses el resto del
                    crédito: un abono de {copM(LUMP)} a un crédito de vivienda de {copM(EXAMPLE.principal)} a {EXAMPLE.years} años te ahorra{' '}
                    <strong>{copM(lump.interestSaved)}</strong> y {duration(lump.monthsSaved)} de cuotas.
                </p>
            }
            cta={{
                href: simulatorHref('co', { tasa: rate, monto: EXAMPLE.principal, plazo: EXAMPLE.years, unico: LUMP, mes: 1 }),
                label: 'Simula tus abonos a capital',
            }}
            faq={[
                {
                    q: '¿Abono a capital y pago anticipado son lo mismo?',
                    a: 'Sí, en la práctica. La ley habla de pago anticipado o prepago; los bancos y los deudores suelen decir abono a capital o abono extraordinario. Puede ser parcial (un abono) o total (cancelar el crédito).',
                },
                {
                    q: '¿Me pueden cobrar una penalidad por abonar a capital?',
                    a: 'En los créditos de vivienda, no: la Ley 546 de 1999 permite prepagar total o parcialmente en cualquier momento sin penalidad. La Ley 2032 de 2020 extendió el pago anticipado sin penalidad a la mayoría de créditos en pesos. Revisa tu contrato si es un crédito en otra moneda o de muy alto monto.',
                },
                {
                    q: '¿Hay un monto mínimo para abonar?',
                    a: 'La ley no fija un mínimo. Cada banco tiene su procedimiento y algunos piden un valor mínimo por canal (app, oficina o PSE); consúltalo antes de hacer el pago.',
                },
                {
                    q: '¿Cuándo conviene más hacer un abono?',
                    a: 'Lo antes posible. Al principio del crédito el saldo es más alto y la mayor parte de la cuota se va en intereses, así que un abono temprano evita más intereses que uno al final.',
                },
                {
                    q: '¿El abono reduce el plazo o la cuota?',
                    a: 'Lo eliges tú. Reducir el plazo ahorra más intereses; reducir la cuota libera dinero cada mes. Pídelo por escrito, porque algunos bancos aplican la reducción de cuota por defecto.',
                },
            ]}
            sources={[
                {
                    label: 'Ley 546 de 1999: prepago sin penalidad y elección de plazo o cuota (Superintendencia Financiera)',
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
            howTo={[
                {
                    name: 'Consulta el saldo',
                    text: 'Pide al banco el saldo de capital y el procedimiento para hacer abonos extraordinarios.',
                },
                {
                    name: 'Elige plazo o cuota',
                    text: 'Decide si el abono debe reducir el plazo (más ahorro) o la cuota (más alivio mensual) y déjalo por escrito.',
                },
                {
                    name: 'Haz el pago',
                    text: 'Paga por el canal que indique el banco, separado de la cuota mensual, y guarda el comprobante.',
                },
                {
                    name: 'Verifica el extracto',
                    text: 'Revisa que el saldo bajó por el valor completo y que el nuevo plazo o cuota es el que pediste.',
                },
            ]}
        >
            <h2>Cuota normal frente a abono a capital</h2>
            <p>
                Cada cuota mensual tiene dos partes: los intereses del mes y una porción de capital. En un crédito de{' '}
                {copM(EXAMPLE.principal)} a {EXAMPLE.years} años al {pct(rate)} EA (tasa promedio No VIS de {monthLabel(month)}), la primera
                cuota es de {cop(first.payment)}:
            </p>
            <div className={styles.tableWrap}>
                <table>
                    <thead>
                        <tr>
                            <th>Primera cuota</th>
                            <th>Valor</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Intereses</td>
                            <td>{cop(first.interest)}</td>
                        </tr>
                        <tr>
                            <td>Capital</td>
                            <td>{cop(first.principal)}</td>
                        </tr>
                        <tr className={styles.highlight}>
                            <td>Parte que va a intereses</td>
                            <td>{pct(interestShare * 100, 0)}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <p>
                Un abono a capital no tiene esa división: todo el valor baja el saldo. Por eso un abono temprano rinde tanto, ya que ataca
                el saldo justo cuando los intereses pesan más.
            </p>

            <h2>Calcula cuánto te ahorra tu abono</h2>
            <p>Cambia los valores por los de tu crédito. El cálculo compara reducir el plazo y reducir la cuota.</p>
            <AbonoCalculator market="co" initial={{ balance: EXAMPLE.principal, rate, years: EXAMPLE.years, lump: LUMP }} />

            <h2>¿Reducir el plazo o la cuota?</h2>
            <p>
                Con el mismo abono, reducir el plazo casi siempre ahorra varias veces más intereses que reducir la cuota. Reducir la cuota
                tiene sentido si tu presupuesto está apretado. Lo explicamos con cifras en{' '}
                <Link href="/co/abono-a-capital-plazo-o-cuota">abono a capital: ¿plazo o cuota?</Link>.
            </p>

            <h2>Qué dice la ley en Colombia</h2>
            <ul>
                <li>
                    <strong>Crédito de vivienda (Ley 546 de 1999):</strong> puedes hacer prepagos totales o parciales en cualquier momento
                    sin penalidad, y en los parciales eliges si se reduce la cuota o el plazo.
                </li>
                <li>
                    <strong>Otros créditos (Ley 2032 de 2020):</strong> amplió el derecho a pagar anticipadamente sin penalidad y a elegir
                    entre plazo y cuota en la mayoría de créditos en pesos.
                </li>
            </ul>

            <h2>Cómo hacer un abono a capital</h2>
            <ol>
                <li>Pide al banco el saldo de capital y el procedimiento para abonos extraordinarios.</li>
                <li>
                    Decide si quieres reducir <strong>plazo</strong> o <strong>cuota</strong> y déjalo por escrito.
                </li>
                <li>Paga por el canal que te indiquen, separado de la cuota mensual, y guarda el comprobante.</li>
                <li>Revisa en el siguiente extracto que el saldo bajó por el valor completo.</li>
            </ol>
            <p>
                Si el banco no aplica el abono como pediste, usa la{' '}
                <Link href="/co/carta-abono-a-capital">carta modelo para pedir el abono a capital con reducción de plazo</Link>. Y si
                recibes prima, mira <Link href="/co/abonar-prima-credito-hipotecario">cuánto ahorras si la abonas a tu crédito</Link>.
            </p>
        </GuideLayout>
    );
}
