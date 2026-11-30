import { notFound } from 'next/navigation';
import GuideLayout from '@/components/Guide/GuideLayout';
import CopyBlock from '@/components/Guide/CopyBlock';
import styles from '@/components/Guide/Guide.module.css';
import { copM, duration, EXAMPLE, pct, referenceRate, scenario } from '@/lib/guides/co';
import { coOnlyParams, guideMetadata } from '@/lib/guides/metadata';

const SLUG = 'carta-abono-a-capital';
export const dynamicParams = false;
export const generateStaticParams = coOnlyParams;
export const generateMetadata = ({ params }: { params: { market: string } }) => guideMetadata(params.market, SLUG);

const STEPS = [
    {
        name: 'Pide el saldo y confirma el canal',
        text: 'Consulta el saldo de capital y pregunta por qué canal recibe el banco los abonos extraordinarios: app, oficina o radicación de una carta.',
    },
    {
        name: 'Radica la solicitud por escrito',
        text: 'Envía la carta indicando el número del crédito, el valor del abono y que debe aplicarse a capital con reducción del plazo, manteniendo la cuota.',
    },
    {
        name: 'Haz el pago como abono extraordinario',
        text: 'Paga el valor como abono a capital, no como pago anticipado de cuotas. Guarda el comprobante.',
    },
    {
        name: 'Verifica el nuevo plan de pagos',
        text: 'Pide el plan de pagos actualizado y revisa que el número de cuotas haya bajado y la cuota siga igual. Si no, reclama con la carta radicada.',
    },
];

const LETTER = `[Ciudad], [fecha]

Señores
[Nombre del banco]
Área de cartera hipotecaria

Referencia: Abono extraordinario a capital, crédito de vivienda n.º [número del crédito]

Yo, [nombre completo], identificado(a) con cédula de ciudadanía n.º [número], titular del crédito de la referencia, informo que el [fecha del pago] realizaré (o realicé) un abono extraordinario a capital por valor de $[valor].

Con base en el numeral 8 del artículo 17 de la Ley 546 de 1999, solicito que este abono se aplique en su totalidad a capital y que se utilice para REDUCIR EL PLAZO del crédito, manteniendo el valor de la cuota mensual. No autorizo que se aplique a reducir la cuota ni como pago anticipado de cuotas futuras.

Solicito además que me envíen el plan de pagos actualizado a [correo electrónico], donde se refleje el nuevo número de cuotas pendientes.

Atentamente,

[Firma]
[Nombre completo]
C.C. [número]
Teléfono: [número]`;

export default function Page({ params }: { params: { market: string } }) {
    if (params.market !== 'co') notFound();
    const { rate } = referenceRate();
    const term = scenario({ lumpSum: { amount: 10_000_000, month: 12 } }, 'reduceTerm');
    const pay = scenario({ lumpSum: { amount: 10_000_000, month: 12 } }, 'reducePayment');

    return (
        <GuideLayout
            slug={SLUG}
            lead={
                <p>
                    Para que tu abono reduzca el plazo, <strong>pídelo por escrito antes de pagar</strong>, con el número del crédito, el
                    valor del abono y la instrucción expresa de reducir el plazo. La ley te da el derecho a elegir; si no lo indicas,
                    algunos bancos reducen la cuota por defecto, y la diferencia puede ser grande: en un crédito de{' '}
                    {copM(EXAMPLE.principal)} al {pct(rate)} EA, un abono de $10 millones ahorra {copM(term.interestSaved)} a plazo y solo{' '}
                    {copM(pay.interestSaved)} a cuota.
                </p>
            }
            howTo={STEPS}
            faq={[
                {
                    q: '¿El banco puede negarse a aplicar el abono a plazo?',
                    a: 'En créditos de vivienda, la Ley 546 de 1999 (artículo 17, numeral 8) permite prepagar total o parcialmente sin penalidad y le da al deudor la elección entre reducir la cuota o el plazo. Si el banco no respeta tu instrucción, puedes presentar una queja ante el defensor del consumidor financiero de la entidad o ante la Superintendencia Financiera.',
                },
                {
                    q: '¿Hay un monto mínimo para abonar?',
                    a: 'La ley no fija un mínimo, pero cada banco puede tener reglas operativas para recibir abonos. Pregunta antes de pagar.',
                },
                {
                    q: '¿Esto aplica a otros créditos?',
                    a: 'Sí. La Ley 1555 de 2012 y la Ley 2032 de 2020 extienden el pago anticipado sin penalidad y la elección entre plazo y cuota a otros créditos, con algunas excepciones. Revisa las condiciones de tu contrato.',
                },
            ]}
            sources={[
                {
                    label: 'Ley 546 de 1999, artículo 17, numeral 8 (Superintendencia Financiera)',
                    url: 'https://www.superfinanciera.gov.co/publicaciones/18864/normativaconceptos-y-jurisprudencia-conceptoshistorico-doctrina-y-conceptos-anteriores-superintendencias-bancaria-y-de-valores-doctrinas-y-conceptos-financieros-indice-general-creditos-de-vivienda-18864',
                },
                {
                    label: 'Ley 1555 de 2012 (normograma DIAN)',
                    url: 'https://normograma.dian.gov.co/dian/compilacion/docs/ley_1555_2012.htm',
                },
                {
                    label: 'Ley 2032 de 2020: pago anticipado de créditos',
                    url: 'https://encolombia.com/derecho/leyes/pago-anticipado-creditos/',
                },
                {
                    label: 'Abono a capital: disminuir plazo o cuota (Gerencie.com)',
                    url: 'https://www.gerencie.com/abono-a-capital-disminuir-plazo-o-cuota.html',
                },
            ]}
        >
            <h2>Paso a paso</h2>
            <ol>
                {STEPS.map((s) => (
                    <li key={s.name}>
                        <strong>{s.name}.</strong> {s.text}
                    </li>
                ))}
            </ol>

            <h2>Carta modelo</h2>
            <p>Copia la carta, reemplaza los campos entre corchetes y radícala en el canal que te indique tu banco.</p>
            <CopyBlock text={LETTER} />

            <h2>Qué revisar después del abono</h2>
            <ul>
                <li>El saldo de capital bajó exactamente en el valor abonado.</li>
                <li>
                    El número de cuotas pendientes es menor y la cuota es la misma. En el ejemplo de esta guía, el crédito pasaría de{' '}
                    {duration(term.base.months)} a {duration(term.res.months)}.
                </li>
                <li>No te cobraron comisión ni penalidad por el prepago.</li>
            </ul>
            <div className={styles.callout}>
                ¿Aún no decides entre plazo y cuota? Mira la comparación completa en{' '}
                <a href="/co/abono-a-capital-plazo-o-cuota">reducir plazo o reducir cuota</a>.
            </div>
        </GuideLayout>
    );
}
