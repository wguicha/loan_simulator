import { describe, expect, it } from 'vitest';
import { getDictionary, hreflangAlternates, MARKET_IDS, marketFromAcceptLanguage } from './markets';

describe('marketFromAcceptLanguage', () => {
    it.each([
        ['es-CO,es;q=0.9,en;q=0.8', 'co'],
        ['es-MX', 'co'],
        ['es-ES,es;q=0.9', 'es'],
        ['pt-PT,pt;q=0.9', 'pt'],
        ['pt-BR', 'pt'],
        ['en-US,en;q=0.9', 'us'],
        ['fr-FR,en;q=0.5', 'us'],
        ['de-DE', null],
        [null, null],
    ])('%s → %s', (header, expected) => {
        expect(marketFromAcceptLanguage(header)).toBe(expected);
    });
});

describe('markets', () => {
    it('cada mercado tiene diccionario completo', () => {
        const keys = (o: object): string[] =>
            Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? keys(v).map((s) => `${k}.${s}`) : [k]));
        const reference = keys(getDictionary('co')).sort();
        for (const id of MARKET_IDS) {
            expect(keys(getDictionary(id)).sort()).toEqual(reference);
        }
    });

    it('hreflang incluye todos los mercados y x-default', () => {
        expect(hreflangAlternates()).toEqual({ 'es-CO': '/co', 'pt-PT': '/pt', 'es-ES': '/es', 'en-US': '/us', 'x-default': '/' });
    });
});
