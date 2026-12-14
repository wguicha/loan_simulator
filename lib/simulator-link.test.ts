import { describe, expect, it } from 'vitest';
import { parseSimulatorParams, simulatorHref } from './simulator-link';

describe('simulator links', () => {
    it('construye y lee el mismo enlace', () => {
        const href = simulatorHref('co', { tasa: 15.39, monto: 200_000_000, plazo: 20, periodico: 1_500_000, cada: 6 });
        expect(href).toBe('/co?tasa=15.39&monto=200000000&plazo=20&periodico=1500000&cada=6');
        const { params, hasExtras } = parseSimulatorParams(href.split('?')[1]);
        expect(params).toEqual({ tasa: 15.39, monto: 200_000_000, plazo: 20, periodico: 1_500_000, cada: 6 });
        expect(hasExtras).toBe(true);
    });

    it('ignora valores inválidos o fuera de rango', () => {
        const { params, hasExtras } = parseSimulatorParams('tasa=abc&plazo=90&cada=7&monto=-5&mensual=0');
        expect(params).toEqual({ mensual: 0 });
        expect(hasExtras).toBe(true);
    });

    it('sin abonos en el enlace', () => {
        expect(parseSimulatorParams('tasa=12').hasExtras).toBe(false);
        expect(simulatorHref('pt', {})).toBe('/pt');
    });

    it('lee la comisión de amortización y la acota a 0–5 %', () => {
        expect(parseSimulatorParams('comissao=0').params).toEqual({ comissao: 0 });
        expect(parseSimulatorParams('comissao=9').params).toEqual({});
        expect(simulatorHref('pt', { unico: 10000, mes: 1, comissao: 0 })).toBe('/pt?unico=10000&mes=1&comissao=0');
    });
});
