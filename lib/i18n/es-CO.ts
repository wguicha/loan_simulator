import type { Dictionary } from './types';

const dict: Dictionary = {
    meta: {
        title: 'Simulador de crédito hipotecario con abonos a capital | Colombia',
        description:
            'Calcula cuántos años e intereses te ahorras con abonos extraordinarios a tu crédito de vivienda. Compara reducir plazo vs. reducir cuota con tasa EA.',
    },
    slogan: 'Atrévete a ser financieramente diferente',
    h1: 'Simulador de crédito hipotecario con abonos a capital',
    intro:
        'Un abono extraordinario va directo a capital y puede recortar años a tu crédito de vivienda. Ejemplo: en un crédito de $200 millones al 13% EA a 20 años, abonar $200.000 adicionales cada mes lo termina en 14 años y 11 meses y ahorra unos $101 millones en intereses.',
    marketLabel: 'País',
    form: {
        amount: 'Monto o saldo del crédito',
        rate: 'Tasa de interés',
        term: 'Plazo',
        years: 'años',
        yearOne: 'año',
        months: 'meses',
        monthOne: 'mes',
        extrasTitle: 'Abonos extraordinarios',
        extrasHint: 'Puedes combinar varios tipos de abono.',
        monthlyAmount: 'Abono fijo cada mes',
        percentOfPayment: 'Abono mensual en % de la cuota',
        periodicAmount: 'Abono periódico (p. ej. la prima)',
        periodicEvery: 'Frecuencia',
        every6: 'Cada 6 meses',
        every12: 'Cada 12 meses',
        lumpAmount: 'Abono único',
        lumpMonth: 'En el mes número',
    },
    results: {
        title: 'Resultado',
        empty: 'Ingresa los datos de tu crédito y uno o más abonos para ver cuánto ahorras.',
        noExtras: 'Sin abonos',
        reduceTerm: 'Abono a plazo',
        reducePayment: 'Abono a cuota',
        term: 'Plazo real',
        initialPayment: 'Cuota inicial',
        finalPayment: 'Cuota final',
        totalInterest: 'Intereses totales',
        interestSaved: 'Ahorro en intereses',
        timeSaved: 'Tiempo ahorrado',
        tip: 'En Colombia puedes abonar sin penalidad y elegir si el abono reduce el plazo o la cuota (Ley 546 de 1999). Pide por escrito que se aplique a plazo: algunos bancos lo aplican a cuota por defecto.',
        heroLine: 'antes de lo previsto, con {amount} menos en intereses.',
        heroFinish: 'Pagas la última cuota en {year}, no en {baseYear}.',
        freedYears: 'Años que recuperas',
        paidYears: 'Años pagando',
        heroEmpty: 'Agrega un abono para ver cuántos años le quitas a tu crédito.',
        chartTitle: 'Saldo del crédito en el tiempo',
        balance: 'Saldo',
        month: 'Mes',
    },
    schedule: {
        title: 'Tabla de amortización',
        scenario: 'Escenario',
        month: 'Mes',
        payment: 'Cuota',
        interest: 'Intereses',
        principal: 'Capital',
        extra: 'Abono',
        balance: 'Saldo',
        previous: 'Anterior',
        next: 'Siguiente',
        export: 'Descargar Excel',
        total: 'Total',
    },
    faqTitle: 'Preguntas frecuentes',
    faq: [
        {
            q: '¿Es mejor que el abono reduzca el plazo o la cuota?',
            a: 'Reducir el plazo ahorra más intereses, porque mantienes la misma cuota y terminas antes. Reducir la cuota libera dinero cada mes, pero el ahorro en intereses es menor. El simulador muestra ambos escenarios lado a lado.',
        },
        {
            q: '¿El banco me puede cobrar por abonar a mi crédito de vivienda?',
            a: 'No. La Ley 546 de 1999 permite prepagar el crédito de vivienda total o parcialmente en cualquier momento sin penalidad, y el deudor elige si el abono disminuye la cuota o el plazo.',
        },
        {
            q: '¿Cuánto me ahorro abonando la prima?',
            a: 'Depende del saldo y la tasa. Como referencia, en un crédito de $200 millones al 13% EA a 20 años, abonar $5 millones cada 12 meses lo termina en 12 años y 4 meses. Usa el abono periódico del simulador con tus cifras.',
        },
    ],
    footer: {
        contact: 'Contacto',
        phone: 'Teléfono',
        disclaimer:
            'Simulación informativa con tasa fija en pesos, sin seguros ni comisiones. No reemplaza la proyección oficial de tu entidad financiera.',
    },
};

export default dict;
