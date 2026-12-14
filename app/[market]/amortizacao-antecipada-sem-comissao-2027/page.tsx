import { notFound } from 'next/navigation';
import GuideLayout from '@/components/Guide/GuideLayout';
import styles from '@/components/Guide/Guide.module.css';
import { amortize, convertRate, prepaymentFeeCost, toMonthlyRate } from '@/lib/engine';
import { eur } from '@/lib/guides/pt';
import { guideMetadata, ptOnlyParams } from '@/lib/guides/metadata';
import { simulatorHref } from '@/lib/simulator-link';

const SLUG = 'amortizacao-antecipada-sem-comissao-2027';
export const dynamicParams = false;
export const generateStaticParams = ptOnlyParams;
export const generateMetadata = ({ params }: { params: { market: string } }) => guideMetadata(params.market, SLUG);

/** Exemplo: 150 000 € em dívida, 25 anos, TAN de 3 %, amortização de 10 000 € com a primeira prestação. */
const PRINCIPAL = 150_000;
const YEARS = 25;
const TAN = 3;
const LUMP = 10_000;
const FEE_BASE = 10_000;
const STAMP_DUTY = 4;

export default function Page({ params }: { params: { market: string } }) {
    if (params.market !== 'pt') notFound();
    const months = YEARS * 12;
    const monthlyRate = toMonthlyRate(TAN, 'nominalAnnual');
    const base = amortize({ principal: PRINCIPAL, monthlyRate, months });
    const extras = { lumpSum: { amount: LUMP, month: 1 } };
    const term = amortize({ principal: PRINCIPAL, monthlyRate, months, extras, strategy: 'reduceTerm' });
    const pay = amortize({ principal: PRINCIPAL, monthlyRate, months, extras, strategy: 'reducePayment' });
    const termSaved = base.totalInterest - term.totalInterest;
    const paySaved = base.totalInterest - pay.totalInterest;
    const newPayment = pay.rows[1].payment;
    const ratio = termSaved / paySaved;
    const feeVariable = prepaymentFeeCost(FEE_BASE, 0.5, STAMP_DUTY);
    const feeFixed = prepaymentFeeCost(FEE_BASE, 2, STAMP_DUTY);
    const n = (x: number, d = 1) => x.toLocaleString('pt-PT', { maximumFractionDigits: d });

    const tae = Math.round(convertRate(TAN, 'nominalAnnual', 'effectiveAnnual') * 1e6) / 1e6;
    const href = simulatorHref('pt', { tasa: tae, monto: PRINCIPAL, plazo: YEARS, unico: LUMP, mes: 1, comissao: 0 });

    return (
        <GuideLayout
            market="pt"
            slug={SLUG}
            lead={
                <p>
                    A partir de 1 de janeiro de 2027, quem amortizar um crédito habitação enquanto este estiver em taxa variável deixa de
                    pagar comissão ao banco. A pergunta passa a ser se reduz o prazo ou a prestação: num crédito de {eur(PRINCIPAL)} a{' '}
                    {YEARS} anos, amortizar {eur(LUMP)} e reduzir o prazo poupa <strong>{eur(termSaved)}</strong> em juros, contra{' '}
                    <strong>{eur(paySaved)}</strong> se reduzir a prestação.
                </p>
            }
            cta={{ href, label: 'Simule a sua amortização' }}
            faq={[
                {
                    q: 'A isenção já está em vigor?',
                    a: 'Aplica-se a partir de 1 de janeiro de 2027, com a entrada em vigor do Orçamento do Estado para 2027, aprovado em votação final global a 24 de novembro de 2026. Confirme com o seu banco na data em que for amortizar.',
                },
                {
                    q: 'Tenho taxa mista. Fico isento?',
                    a: 'Só se amortizar durante o período em que o contrato está em taxa variável. Durante o período de taxa fixa mantém-se a comissão de até 2%.',
                },
                {
                    q: 'Posso amortizar várias vezes por ano?',
                    a: 'Sim. Sem comissão, fazer amortizações mais pequenas e frequentes deixa de ser penalizador, e cada euro amortizado mais cedo poupa mais juros.',
                },
                {
                    q: 'Vale a pena esperar por janeiro para amortizar?',
                    a: `Se o seu crédito é a taxa variável e está a pensar amortizar nas próximas semanas, esperar por janeiro evita a comissão de 0,5% (${eur(feeVariable)} por cada ${eur(FEE_BASE)}, já com Imposto do Selo). Compare com os juros desses dias de espera, que normalmente são menores.`,
                },
            ]}
            sources={[
                {
                    label: 'Decreto-Lei n.º 74-A/2017: limites da comissão de reembolso antecipado (Banco de Portugal)',
                    url: 'https://www.bportugal.pt/sites/default/files/anexos/legislacoes/447011722_4.doc.pdf',
                },
                {
                    label: 'OE2027: aprovada a suspensão da comissão de reembolso antecipado (DN)',
                    url: 'https://www.dn.pt/pol%C3%ADtica/oe2027-aprovada-a-suspenso-da-comisso-de-reembolso-antecipado-de-crditos-habitao',
                },
                {
                    label: 'Parlamento extinguiu a comissão por reembolso antecipado (Economia & Finanças)',
                    url: 'https://economiafinancas.com/2026/oficial-parlamento-extinguiu-a-comissao-por-reembolso-antecipado-de-credito-a-habitacao/',
                },
                {
                    label: 'Comissão de reembolso antecipado chega ao fim em 2027 (Doutor Finanças)',
                    url: 'https://doutorfinancas.pt/creditos/credito-habitacao/comissao-de-reembolso-antecipado-no-credito-habitacao-chega-ao-fim-em-2027',
                },
                {
                    label: 'Amortizar o crédito habitação vai deixar de ter comissão (e-konomista)',
                    url: 'https://www.e-konomista.pt/amortizar-credito-habitacao-sem-comissao/',
                },
                {
                    label: 'Amortizar o crédito da casa em 2027 (ComparaMais)',
                    url: 'https://www.comparamais.pt/credito-habitacao/amortizar-credito-casa-2027/',
                },
            ]}
            howTo={[
                { name: 'Peça o valor em dívida', text: 'Peça ao banco o valor exato em dívida e confirme o prazo de pré-aviso exigido.' },
                {
                    name: 'Comunique por escrito',
                    text: 'Indique por homebanking, email ou balcão o montante e se quer reduzir o prazo ou reduzir a prestação.',
                },
                { name: 'Confirme a comissão', text: 'Se o crédito estiver em taxa variável, confirme que não foi cobrada comissão.' },
                { name: 'Verifique o novo plano', text: 'Peça o novo plano de pagamentos e verifique a nova prestação ou o novo prazo.' },
            ]}
        >
            <h2>O que muda em 2027</h2>
            <p>
                A 18 de novembro de 2026, o Parlamento aprovou duas propostas na votação na especialidade do Orçamento do Estado para 2027
                (OE2027):
            </p>
            <ul>
                <li>
                    <strong>PSD/CDS:</strong> suspende a comissão de reembolso antecipado durante todo o ano de 2027.
                </li>
                <li>
                    <strong>PS:</strong> elimina a comissão de forma permanente, sempre que o crédito estiver em regime de taxa variável.
                </li>
            </ul>
            <p>
                O OE2027 foi aprovado em votação final global a 24 de novembro. Na prática, a partir de 1 de janeiro de 2027, com a entrada
                em vigor do orçamento, as amortizações em taxa variável deixam de pagar comissão.
            </p>
            <div className={styles.tableWrap}>
                <table>
                    <thead>
                        <tr>
                            <th>Tipo de taxa no momento da amortização</th>
                            <th>Comissão em 2026</th>
                            <th>A partir de 2027</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Variável</td>
                            <td>até 0,5%</td>
                            <td>0%</td>
                        </tr>
                        <tr>
                            <td>Mista, no período variável</td>
                            <td>até 0,5%</td>
                            <td>0%</td>
                        </tr>
                        <tr>
                            <td>Mista, no período fixo</td>
                            <td>até 2%</td>
                            <td>até 2%</td>
                        </tr>
                        <tr>
                            <td>Fixa</td>
                            <td>até 2%</td>
                            <td>até 2% (sem alteração)</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <p>
                Conta o tipo de taxa no dia em que amortiza, não o tipo com que assinou o contrato. A isenção aplica-se tanto à amortização
                parcial como ao reembolso total.
            </p>

            <h2>Quanto custava a comissão</h2>
            <p>
                Até agora, amortizar {eur(FEE_BASE)} num crédito a taxa variável custava até {eur(FEE_BASE * 0.005)} de comissão (0,5%),
                mais {STAMP_DUTY}% de Imposto do Selo sobre essa comissão: {eur(feeVariable)} no total. Em taxa fixa, os mesmos{' '}
                {eur(FEE_BASE)} custam até {eur(feeFixed)} (2% mais Imposto do Selo), e isso não muda em 2027.
            </p>
            <p>
                Em valores baixos parece pouco. Para quem amortiza várias vezes por ano, a soma deixava de ser irrelevante, e era o
                principal argumento para esperar e juntar mais.
            </p>

            <h2>Reduzir prazo ou reduzir prestação: um exemplo</h2>
            <p>
                Crédito de {eur(PRINCIPAL)} em dívida, {YEARS} anos ({months} meses) de prazo restante, TAN de {n(TAN)}% (Euribor + spread)
                e prestação de {eur(base.initialPayment, 2)}. Amortiza {eur(LUMP)} sem comissão, junto com a primeira prestação de 2027.
            </p>
            <div className={styles.tableWrap}>
                <table>
                    <thead>
                        <tr>
                            <th />
                            <th>Não amortizar</th>
                            <th>Reduzir a prestação</th>
                            <th>Reduzir o prazo</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Prestação</td>
                            <td>{eur(base.initialPayment, 2)}</td>
                            <td>
                                {eur(newPayment, 2)} (−{eur(base.initialPayment - newPayment, 2)}/mês)
                            </td>
                            <td>{eur(term.initialPayment, 2)}</td>
                        </tr>
                        <tr>
                            <td>Prazo</td>
                            <td>{base.months} meses</td>
                            <td>{pay.months} meses</td>
                            <td>
                                {term.months} meses (−{base.months - term.months})
                            </td>
                        </tr>
                        <tr>
                            <td>Juros totais</td>
                            <td>{eur(base.totalInterest)}</td>
                            <td>{eur(pay.totalInterest)}</td>
                            <td>{eur(term.totalInterest)}</td>
                        </tr>
                        <tr className={styles.highlight}>
                            <td>Poupança em juros</td>
                            <td>—</td>
                            <td>{eur(paySaved)}</td>
                            <td>{eur(termSaved)}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <p>
                <em>
                    Cálculo pelo sistema francês (prestação constante), com a TAN de {n(TAN)}% durante todo o prazo. Não inclui seguros nem
                    variações futuras da Euribor.
                </em>
            </p>
            <p>
                <strong>Reduzir o prazo</strong> poupa cerca de {n(ratio)} vezes mais juros, porque o capital é pago mais depressa. É a
                opção a escolher se a prestação atual lhe é confortável.
            </p>
            <p>
                <strong>Reduzir a prestação</strong> faz sentido se precisa de folga no orçamento mensal, se a taxa de esforço está alta ou
                se quer proteger-se contra subidas da Euribor.
            </p>

            <h2>Quando não compensa amortizar</h2>
            <p>A comissão desaparece, mas amortizar continua a não ser sempre a melhor decisão:</p>
            <ol>
                <li>
                    <strong>Não tem fundo de emergência.</strong> O dinheiro que entrega ao banco não volta. Mantenha pelo menos 3 a 6 meses
                    de despesas disponíveis.
                </li>
                <li>
                    <strong>Tem dívidas mais caras.</strong> Cartão de crédito, crédito pessoal ou automóvel costumam ter taxas bem acima
                    das do crédito habitação. Comece por essas.
                </li>
                <li>
                    <strong>O seu crédito está em taxa fixa.</strong> A comissão de até 2% mantém-se. Faça as contas: se a taxa fixa for
                    baixa, pode compensar mais poupar ou investir.
                </li>
                <li>
                    <strong>Consegue um rendimento seguro superior à taxa do crédito.</strong> Se uma aplicação sem risco render mais do que
                    a taxa que paga ao banco, depois de impostos, amortizar deixa de ser a opção óbvia.
                </li>
                <li>
                    <strong>Vai precisar de crédito em breve</strong> (por exemplo, para trocar de carro). Pedir dinheiro a uma taxa mais
                    alta depois de amortizar sai caro.
                </li>
            </ol>

            <h2>Como pedir a amortização</h2>
            <ol>
                <li>Peça ao banco o valor exato em dívida e confirme o prazo de pré-aviso exigido.</li>
                <li>
                    Comunique por escrito (homebanking, email ou balcão) o montante e se quer <strong>reduzir o prazo</strong> ou{' '}
                    <strong>reduzir a prestação</strong>. Se não disser nada, o banco pode escolher por si.
                </li>
                <li>Se o crédito estiver em taxa variável, confirme que não foi cobrada comissão.</li>
                <li>Peça o novo plano de pagamentos e verifique a nova prestação ou o novo prazo.</li>
            </ol>
            <p>
                Para ver quanto poupa com o seu capital, taxa e prazo, use o{' '}
                <a href={href} rel="nofollow">
                    simulador de amortização antecipada
                </a>
                .
            </p>
        </GuideLayout>
    );
}
