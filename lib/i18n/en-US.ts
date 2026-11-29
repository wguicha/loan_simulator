import type { Dictionary } from './types';

const dict: Dictionary = {
    meta: {
        title: 'Mortgage Extra Payment Calculator | Pay Off Your Mortgage Early',
        description:
            'See how many years and how much interest you save with extra principal payments on your mortgage. Compare a shorter term vs. a lower payment.',
    },
    slogan: 'Dare to be financially different',
    h1: 'Mortgage extra payment calculator',
    intro:
        'Every extra dollar you pay goes straight to principal, so you pay less interest and finish sooner. Keeping your payment and shortening the term saves more than recasting to a lower payment. Enter your loan to see the difference.',
    marketLabel: 'Country',
    form: {
        amount: 'Loan amount or current balance',
        rate: 'Interest rate',
        term: 'Term',
        years: 'years',
        yearOne: 'year',
        months: 'months',
        monthOne: 'month',
        extrasTitle: 'Extra payments',
        extrasHint: 'You can combine several kinds of extra payments.',
        monthlyAmount: 'Extra payment every month',
        percentOfPayment: 'Extra monthly payment as % of payment',
        periodicAmount: 'Recurring extra payment (e.g. a bonus)',
        periodicEvery: 'Frequency',
        every6: 'Every 6 months',
        every12: 'Every 12 months',
        lumpAmount: 'One-time extra payment',
        lumpMonth: 'In month number',
    },
    results: {
        title: 'Results',
        empty: 'Enter your loan and one or more extra payments to see how much you save.',
        noExtras: 'No extra payments',
        reduceTerm: 'Shorter term',
        reducePayment: 'Lower payment (recast)',
        term: 'Payoff time',
        initialPayment: 'Initial payment',
        finalPayment: 'Final payment',
        totalInterest: 'Total interest',
        interestSaved: 'Interest saved',
        timeSaved: 'Time saved',
        tip: 'Most mortgages allow extra principal payments, but check your loan for a prepayment penalty and ask your servicer to apply the extra amount to principal.',
        heroLine: 'sooner, with {amount} less interest.',
        heroFinish: 'Your last payment lands in {year}, not {baseYear}.',
        freedYears: 'Years you get back',
        paidYears: 'Years paying',
        heroEmpty: 'Add an extra payment to see how many years you cut.',
        chartTitle: 'Loan balance over time',
        balance: 'Balance',
        month: 'Month',
    },
    schedule: {
        title: 'Amortization schedule',
        scenario: 'Scenario',
        month: 'Month',
        payment: 'Payment',
        interest: 'Interest',
        principal: 'Principal',
        extra: 'Extra',
        balance: 'Balance',
        previous: 'Previous',
        next: 'Next',
        export: 'Download Excel',
        total: 'Total',
    },
    faqTitle: 'Frequently asked questions',
    faq: [
        {
            q: 'Is it better to shorten the term or lower the payment?',
            a: 'Shortening the term saves more interest, because you keep the same payment and finish earlier. Recasting to a lower payment frees up monthly cash, but total savings are smaller.',
        },
        {
            q: 'Which rate should I enter?',
            a: 'Enter your note rate (the interest rate on your loan), not the APR, which also includes fees. For an adjustable-rate mortgage, use the current rate.',
        },
        {
            q: 'When do extra payments help the most?',
            a: 'Early in the loan, when most of each payment is interest. Even small monthly extra payments made in the first years can cut several years off a 30-year mortgage.',
        },
    ],
    footer: {
        contact: 'Contact',
        phone: 'Phone',
        disclaimer:
            'Estimate based on a fixed rate for the full term, excluding taxes, insurance, PMI and fees. Not a loan offer or financial advice.',
    },
};

export default dict;
