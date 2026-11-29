import type { Dictionary } from './types';

const dict: Dictionary = {
    meta: {
        title: 'Simulador de hipoteca con amortización anticipada | España',
        description:
            'Calcula cuántos años e intereses te ahorras amortizando tu hipoteca de forma anticipada. Compara reducir plazo frente a reducir cuota.',
    },
    slogan: 'Atrévete a ser financieramente diferente',
    h1: 'Simulador de hipoteca con amortización anticipada',
    intro:
        'Amortizar parte de la hipoteca antes de tiempo reduce el capital pendiente y, con él, los intereses. Si mantienes la cuota y reduces el plazo, el ahorro es mayor que si mantienes el plazo y bajas la cuota. Introduce tus datos para ver la diferencia.',
    marketLabel: 'País',
    form: {
        amount: 'Capital pendiente de la hipoteca',
        rate: 'Tipo de interés',
        term: 'Plazo',
        years: 'años',
        yearOne: 'año',
        months: 'meses',
        monthOne: 'mes',
        extrasTitle: 'Amortizaciones anticipadas',
        extrasHint: 'Puedes combinar varios tipos de amortización.',
        monthlyAmount: 'Aportación extra cada mes',
        percentOfPayment: 'Aportación mensual en % de la cuota',
        periodicAmount: 'Amortización periódica (p. ej. la paga extra)',
        periodicEvery: 'Frecuencia',
        every6: 'Cada 6 meses',
        every12: 'Cada 12 meses',
        lumpAmount: 'Amortización puntual',
        lumpMonth: 'En el mes número',
    },
    results: {
        title: 'Resultado',
        empty: 'Introduce los datos de tu hipoteca y una o más amortizaciones para ver cuánto ahorras.',
        noExtras: 'Sin amortizar',
        reduceTerm: 'Reducir plazo',
        reducePayment: 'Reducir cuota',
        term: 'Plazo real',
        initialPayment: 'Cuota inicial',
        finalPayment: 'Cuota final',
        totalInterest: 'Intereses totales',
        interestSaved: 'Ahorro en intereses',
        timeSaved: 'Tiempo ahorrado',
        tip: 'Tu banco puede cobrar una comisión por amortización anticipada según el contrato y el tipo de hipoteca. Revisa tu escritura antes de amortizar.',
        heroLine: 'antes de lo previsto, con {amount} menos de intereses.',
        heroFinish: 'Pagas la última cuota en {year}, no en {baseYear}.',
        freedYears: 'Años que recuperas',
        paidYears: 'Años pagando',
        heroEmpty: 'Añade una amortización para ver cuántos años le quitas a tu hipoteca.',
        chartTitle: 'Capital pendiente en el tiempo',
        balance: 'Capital pendiente',
        month: 'Mes',
    },
    schedule: {
        title: 'Cuadro de amortización',
        scenario: 'Escenario',
        month: 'Mes',
        payment: 'Cuota',
        interest: 'Intereses',
        principal: 'Capital',
        extra: 'Amortización',
        balance: 'Pendiente',
        previous: 'Anterior',
        next: 'Siguiente',
        export: 'Descargar Excel',
        total: 'Total',
    },
    faqTitle: 'Preguntas frecuentes',
    faq: [
        {
            q: '¿Qué conviene más: reducir plazo o reducir cuota?',
            a: 'Reducir plazo ahorra más intereses, porque sigues pagando la misma cuota y terminas antes. Reducir cuota alivia tu presupuesto mensual, pero el ahorro total es menor.',
        },
        {
            q: '¿Qué tipo de interés debo introducir?',
            a: 'Usa el TIN de tu hipoteca, que es el que se aplica para calcular la cuota. La TAE incluye otros costes y sirve para comparar ofertas. En hipotecas variables, introduce el tipo vigente (Euríbor más diferencial).',
        },
        {
            q: '¿Cuándo es mejor amortizar?',
            a: 'Cuanto antes, mayor es el ahorro, porque al principio la mayor parte de la cuota son intereses. Ten en cuenta la posible comisión de amortización y si te conviene más mantener un colchón de ahorro.',
        },
    ],
    footer: {
        contact: 'Contacto',
        phone: 'Teléfono',
        disclaimer:
            'Simulación orientativa con tipo fijo durante todo el plazo, sin seguros ni comisiones. No sustituye la información oficial de tu banco.',
    },
};

export default dict;
