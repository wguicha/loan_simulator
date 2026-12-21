import { notFound } from 'next/navigation';
import GuideLayout from '@/components/Guide/GuideLayout';
import AbonoCalculator from '@/components/Guide/AbonoCalculator';
import styles from '@/components/Guide/Guide.module.css';
import { amortize, convertRate, toMonthlyRate } from '@/lib/engine';
import { eurEs as eur } from '@/lib/guides/es';
import { esOnlyParams, guideMetadata } from '@/lib/guides/metadata';
import { simulatorHref } from '@/lib/simulator-link';

const SLUG = 'amortizar-hipoteca-reducir-cuota-o-plazo';
export const dynamicParams = false;
export const generateStaticParams = esOnlyParams;
export const generateMetadata = ({ params }: { params: { market: string } }) => guideMetadata(params.market, SLUG);

/** Ejemplo: 150.000 € pendientes, 25 años, TIN 3 %, amortización de 10.000 € con la próxima cuota y sin comisión. */
const PRINCIPAL = 150_000;
const YEARS = 25;
const TIN = 3;
const LUMP = 10_000;
const DEDUCTION_BASE = 9_040;

export default function Page({ params }: { params: { market: string } }) {
    if (params.market !== 'es') notFound();
    const months = YEARS * 12;
    const monthlyRate = toMonthlyRate(TIN, 'nominalAnnual');
    const base = amortize({ principal: PRINCIPAL, monthlyRate, months });
    const extras = { lumpSum: { amount: LUMP, month: 1 } };
    const term = amortize({ principal: PRINCIPAL, monthlyRate, months, extras, strategy: 'reduceTerm' });
    const pay = amortize({ principal: PRINCIPAL, monthlyRate, months, extras, strategy: 'reducePayment' });
    const termSaved = base.totalInterest - term.totalInterest;
    const paySaved = base.totalInterest - pay.totalInterest;
    const newPayment = pay.rows[1].payment;
    const ratio = termSaved / paySaved;
    const n = (x: number, d = 1) => x.toLocaleString('es-ES', { maximumFractionDigits: d });
    const fee = (p: number) => eur((LUMP * p) / 100);

    const tae = Math.round(convertRate(TIN, 'nominalAnnual', 'effectiveAnnual') * 1e6) / 1e6;
    const href = simulatorHref('es', { tasa: tae, monto: PRINCIPAL, plazo: YEARS, unico: LUMP, mes: 1, comissao: 0 });

    return (
        <GuideLayout
            market="es"
            slug={SLUG}
            lead={
                <p>
                    Reducir el plazo ahorra más del doble de intereses. Si amortizas {eur(LUMP)} de una hipoteca de {eur(PRINCIPAL)} a{' '}
                    {YEARS} años al {n(TIN)} % TIN, reducir el plazo te ahorra <strong>{eur(termSaved)}</strong> en intereses y{' '}
                    {base.months - term.months} cuotas; reducir la cuota te ahorra <strong>{eur(paySaved)}</strong> y baja la mensualidad en{' '}
                    {eur(base.initialPayment - newPayment, 2)}.
                </p>
            }
            cta={{ href, label: 'Simula tu amortización' }}
            faq={[
                {
                    q: '¿Qué conviene más, reducir cuota o plazo?',
                    a: `Si la cuota actual te resulta cómoda, reducir el plazo: en el ejemplo ahorra unas ${n(ratio)} veces más intereses. Reducir la cuota conviene si necesitas margen cada mes o tienes una hipoteca variable y quieres protegerte de subidas del Euríbor.`,
                },
                {
                    q: '¿Cuánto me puede cobrar el banco por amortizar?',
                    a: 'En hipotecas firmadas desde el 16 de junio de 2019, como máximo un 0,25 % del capital amortizado los 3 primeros años o un 0,15 % los 5 primeros si son a tipo variable (después, nada), y un 2 % los 10 primeros años o un 1,5 % después si son a tipo fijo. Las hipotecas anteriores se rigen por lo que diga la escritura.',
                },
                {
                    q: '¿Es mejor amortizar al principio de la hipoteca?',
                    a: 'Sí. Al principio la mayor parte de la cuota son intereses, así que cada euro amortizado pronto evita más intereses. Compara con la comisión, que en las variables desaparece a partir del sexto año.',
                },
                {
                    q: 'Compré antes de 2013. ¿Me afecta en la Renta?',
                    a: `Si aplicas la deducción por vivienda habitual, puedes deducir el 15 % de lo que pagues de hipoteca al año, con una base máxima de ${eur(DEDUCTION_BASE)}. Si tus cuotas no llegan a ese límite, amortizar hasta completarlo antes del 31 de diciembre te da una deducción adicional.`,
                },
            ]}
            sources={[
                {
                    label: 'Banco de España: comisión por amortización anticipada (Ley 5/2019)',
                    url: 'https://clientebancario.bde.es/pcb/es/menu-horizontal/productosservici/relacionados/comisiones/comisionesproduc/compensacion-o-comision-por-reembolso-o-amortizacion-anticipada-total-o-parcial.html',
                },
                {
                    label: 'Ley hipotecaria: comisiones por amortización anticipada (HelpMyCash)',
                    url: 'https://www.helpmycash.com/hipotecas/ley-hipotecaria',
                },
                {
                    label: 'Agencia Tributaria: deducción por inversión en vivienda habitual',
                    url: 'https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-ayuda-presentacion/irpf-2019/9-cumplimentacion-irpf-anexo-a1-a4/9_1-deduccion-inversion-vivienda-habitual/9_1_1-adquisicion-rehabilitacion-vivienda-habitual.html',
                },
                {
                    label: 'Amortizar anticipadamente el préstamo de la vivienda habitual (OCU)',
                    url: 'https://www.ocu.org/fincas-y-casas/gestion/fiscalidad/analisis/2024/11/ahorro-fiscal-vivienda-habitual',
                },
            ]}
            howTo={[
                {
                    name: 'Pide el capital pendiente',
                    text: 'Solicita al banco el capital pendiente y la comisión que aplica según tu escritura.',
                },
                {
                    name: 'Elige cuota o plazo',
                    text: 'Indica por escrito el importe y si la amortización debe reducir la cuota o el plazo.',
                },
                { name: 'Revisa la comisión', text: 'Comprueba que la comisión cobrada no supera el límite legal de tu tipo de hipoteca.' },
                {
                    name: 'Pide el nuevo cuadro',
                    text: 'Solicita el nuevo cuadro de amortización y verifica la cuota o el plazo resultante.',
                },
            ]}
        >
            <h2>El ejemplo, paso a paso</h2>
            <p>
                Hipoteca con {eur(PRINCIPAL)} pendientes, {YEARS} años ({months} cuotas) por delante, {n(TIN)} % TIN y cuota de{' '}
                {eur(base.initialPayment, 2)}. Amortizas {eur(LUMP)} junto con la próxima cuota, sin comisión.
            </p>
            <div className={styles.tableWrap}>
                <table>
                    <thead>
                        <tr>
                            <th />
                            <th>Sin amortizar</th>
                            <th>Reducir cuota</th>
                            <th>Reducir plazo</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Cuota</td>
                            <td>{eur(base.initialPayment, 2)}</td>
                            <td>{eur(newPayment, 2)}</td>
                            <td>{eur(term.initialPayment, 2)}</td>
                        </tr>
                        <tr>
                            <td>Cuotas</td>
                            <td>{base.months}</td>
                            <td>{pay.months}</td>
                            <td>
                                {term.months} (−{base.months - term.months})
                            </td>
                        </tr>
                        <tr>
                            <td>Intereses totales</td>
                            <td>{eur(base.totalInterest)}</td>
                            <td>{eur(pay.totalInterest)}</td>
                            <td>{eur(term.totalInterest)}</td>
                        </tr>
                        <tr className={styles.highlight}>
                            <td>Ahorro en intereses</td>
                            <td>—</td>
                            <td>{eur(paySaved)}</td>
                            <td>{eur(termSaved)}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <p>
                <em>
                    Cálculo con el sistema francés (cuota constante) y el mismo tipo durante todo el plazo. No incluye seguros ni cambios
                    del Euríbor.
                </em>
            </p>

            <h2>Calcula tu caso</h2>
            <p>Cambia los valores por los de tu hipoteca:</p>
            <AbonoCalculator market="es" initial={{ balance: PRINCIPAL, rate: TIN, years: YEARS, lump: LUMP }} />

            <h2>Cuándo reducir el plazo y cuándo la cuota</h2>
            <p>
                <strong>Reduce el plazo</strong> si la cuota actual te resulta cómoda. El capital baja más rápido y pagas intereses durante
                menos años, por eso el ahorro es mucho mayor.
            </p>
            <p>
                <strong>Reduce la cuota</strong> si tu tasa de esfuerzo es alta, esperas menos ingresos o tienes una hipoteca variable y
                quieres margen ante subidas del Euríbor. Una cuota menor también te da más flexibilidad: puedes seguir pagando de más por tu
                cuenta cuando te sobre dinero.
            </p>

            <h2>La comisión que puede cobrar el banco</h2>
            <p>
                En las hipotecas firmadas desde el 16 de junio de 2019, la Ley 5/2019 fija estos límites sobre el capital que amortizas. Tu
                escritura dice cuál de las dos opciones del tipo variable se pactó:
            </p>
            <div className={styles.tableWrap}>
                <table>
                    <thead>
                        <tr>
                            <th>Tipo de hipoteca</th>
                            <th>Límite</th>
                            <th>Sobre {eur(LUMP)}</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Variable, primeros 3 años</td>
                            <td>0,25 %</td>
                            <td>{fee(0.25)}</td>
                        </tr>
                        <tr>
                            <td>Variable, primeros 5 años (alternativa)</td>
                            <td>0,15 %</td>
                            <td>{fee(0.15)}</td>
                        </tr>
                        <tr>
                            <td>Variable, después</td>
                            <td>0 %</td>
                            <td>0 €</td>
                        </tr>
                        <tr>
                            <td>Fija, primeros 10 años</td>
                            <td>2 %</td>
                            <td>{fee(2)}</td>
                        </tr>
                        <tr>
                            <td>Fija, después</td>
                            <td>1,5 %</td>
                            <td>{fee(1.5)}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <p>
                Además, la comisión no puede superar la pérdida financiera real del banco. En una hipoteca variable, incluso en los primeros
                años, la comisión es pequeña frente al ahorro en intereses.
            </p>

            <h2>Si compraste antes de 2013</h2>
            <p>
                Si compraste tu vivienda habitual antes del 1 de enero de 2013 y aplicaste la deducción antes de esa fecha, puedes deducir
                el 15 % de lo que pagas de hipoteca cada año, con una base máxima de {eur(DEDUCTION_BASE)} ({eur(DEDUCTION_BASE * 0.15)} de
                deducción). Si tus cuotas anuales no llegan a ese límite, amortizar la diferencia antes del 31 de diciembre aumenta tu
                deducción en la Renta.
            </p>

            <h2>Cuándo no conviene amortizar</h2>
            <ol>
                <li>
                    <strong>No tienes fondo de emergencia.</strong> El dinero que entregas al banco no vuelve. Guarda antes entre 3 y 6
                    meses de gastos.
                </li>
                <li>
                    <strong>Tienes deudas más caras.</strong> Tarjetas, préstamos personales o del coche suelen tener tipos mucho más altos:
                    empieza por ellas.
                </li>
                <li>
                    <strong>Tu hipoteca es fija y barata.</strong> Con un tipo bajo y una comisión de hasta el 2 %, puede compensar más
                    ahorrar o invertir.
                </li>
                <li>
                    <strong>Consigues una rentabilidad segura mayor que tu tipo.</strong> Si un depósito sin riesgo rinde más que tu
                    hipoteca, después de impuestos, amortizar deja de ser lo obvio.
                </li>
            </ol>

            <h2>Cómo pedir la amortización</h2>
            <ol>
                <li>Pide al banco el capital pendiente y la comisión que aplica según tu escritura.</li>
                <li>
                    Comunica por escrito el importe y si quieres <strong>reducir la cuota</strong> o <strong>reducir el plazo</strong>.
                </li>
                <li>Comprueba que la comisión cobrada no supera el límite legal.</li>
                <li>Pide el nuevo cuadro de amortización y revisa la cuota o el plazo resultante.</li>
            </ol>
        </GuideLayout>
    );
}
