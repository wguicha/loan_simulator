import type { Dictionary } from './types';

const dict: Dictionary = {
    meta: {
        title: 'Simulador de crédito habitação com amortização antecipada | Portugal',
        description:
            'Calcule quantos anos e quanto em juros poupa com amortizações antecipadas do crédito habitação. Compare reduzir prazo e reduzir prestação.',
    },
    slogan: 'Atreva-se a ser financeiramente diferente',
    h1: 'Simulador de crédito habitação com amortização antecipada',
    intro:
        'Uma amortização antecipada reduz o capital em dívida e, com ele, os juros. Se mantiver a prestação e reduzir o prazo, poupa mais do que se mantiver o prazo e baixar a prestação. Introduza os seus dados para ver a diferença.',
    marketLabel: 'País',
    form: {
        amount: 'Capital em dívida',
        rate: 'Taxa de juro',
        term: 'Prazo',
        years: 'anos',
        yearOne: 'ano',
        months: 'meses',
        monthOne: 'mês',
        extrasTitle: 'Amortizações antecipadas',
        extrasHint: 'Pode combinar vários tipos de amortização.',
        monthlyAmount: 'Reforço fixo todos os meses',
        percentOfPayment: 'Reforço mensal em % da prestação',
        periodicAmount: 'Amortização periódica (ex.: subsídio)',
        periodicEvery: 'Frequência',
        every6: 'A cada 6 meses',
        every12: 'A cada 12 meses',
        lumpAmount: 'Amortização pontual',
        lumpMonth: 'No mês número',
    },
    results: {
        title: 'Resultado',
        empty: 'Introduza os dados do seu crédito e uma ou mais amortizações para ver quanto poupa.',
        noExtras: 'Sem amortizar',
        reduceTerm: 'Reduzir prazo',
        reducePayment: 'Reduzir prestação',
        term: 'Prazo real',
        initialPayment: 'Prestação inicial',
        finalPayment: 'Prestação final',
        totalInterest: 'Juros totais',
        interestSaved: 'Poupança em juros',
        timeSaved: 'Tempo poupado',
        tip: 'O banco pode cobrar uma comissão de amortização antecipada, consoante o contrato e o tipo de taxa. Confirme as condições antes de amortizar.',
        heroLine: 'mais cedo, com {amount} a menos em juros.',
        heroFinish: 'Paga a última prestação em {year}, e não em {baseYear}.',
        freedYears: 'Anos que recupera',
        paidYears: 'Anos a pagar',
        heroEmpty: 'Adicione uma amortização para ver quantos anos tira ao seu crédito.',
        chartTitle: 'Capital em dívida ao longo do tempo',
        balance: 'Capital em dívida',
        month: 'Mês',
    },
    schedule: {
        title: 'Plano de pagamentos',
        scenario: 'Cenário',
        month: 'Mês',
        payment: 'Prestação',
        interest: 'Juros',
        principal: 'Capital',
        extra: 'Amortização',
        balance: 'Em dívida',
        previous: 'Anterior',
        next: 'Seguinte',
        export: 'Descarregar Excel',
        total: 'Total',
    },
    faqTitle: 'Perguntas frequentes',
    faq: [
        {
            q: 'É melhor reduzir o prazo ou a prestação?',
            a: 'Reduzir o prazo poupa mais juros, porque continua a pagar a mesma prestação e termina mais cedo. Reduzir a prestação alivia o orçamento mensal, mas a poupança total é menor.',
        },
        {
            q: 'Que taxa devo introduzir?',
            a: 'Use a TAN do seu crédito, que é a taxa usada no cálculo da prestação. A TAEG inclui outros custos e serve para comparar propostas. Em taxa variável, introduza a taxa atual (Euribor mais spread).',
        },
        {
            q: 'Quando compensa amortizar?',
            a: 'Quanto mais cedo, maior a poupança, porque no início a maior parte da prestação são juros. Tenha em conta a comissão de amortização e a importância de manter uma reserva de emergência.',
        },
    ],
    footer: {
        contact: 'Contacto',
        phone: 'Telefone',
        disclaimer:
            'Simulação indicativa com taxa fixa durante todo o prazo, sem seguros nem comissões. Não substitui a informação oficial do seu banco.',
    },
};

export default dict;
