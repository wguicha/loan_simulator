import { describe, expect, it } from 'vitest';
import { buildMonths, mergeMonths, mergeSources, monthRange, MIN_LOANS, PRODUCTS, type ApiRow, type MonthData } from './aggregate';

const row = (mes: string, entity: string, product: string, rate: number, amount: number, n: number): ApiRow => ({
    mes: `${mes}-01T00:00:00.000`,
    nombre_entidad: entity,
    producto_de_cr_dito: product,
    tm: String(rate * amount),
    monto: String(amount),
    n: String(n),
});

describe('buildMonths', () => {
    // Cifras reales de octubre de 2026 (datos.gov.co, qzsc-9esp), redondeadas.
    const rows = [
        row('2026-10', 'Fondo Nacional del Ahorro', PRODUCTS.vis, 11.4977, 98826679372, 856),
        row('2026-10', 'Banco Davivienda', PRODUCTS.vis, 14.4949, 261700594886, 2153),
        row('2026-10', 'La Hipotecaria', PRODUCTS.vis, 15.9, 39894741, 1),
        row('2026-10', 'Bancolombia', PRODUCTS.noVis, 15.7735, 298645541221, 1067),
        row('2026-11', 'Bancolombia', PRODUCTS.noVis, 15.75, 149260655254, 553),
        row('2026-10', 'Bancolombia', 'Consumo otros', 20, 1000, 10),
    ];

    it('calcula tasa ponderada por entidad y del sistema, y descarta el mes incompleto', () => {
        const months = buildMonths(rows, '2026-11-20');
        expect(months.map((m) => m.month)).toEqual(['2026-10']);
        const vis = months[0].vis!;
        expect(vis.entities.map((e) => e.entity)).toEqual(['Fondo Nacional del Ahorro', 'Banco Davivienda']);
        expect(vis.entities[0].rate).toBe(11.5);
        // El promedio del sistema incluye a la entidad con pocos créditos.
        const expected = (11.4977 * 98826679372 + 14.4949 * 261700594886 + 15.9 * 39894741) / (98826679372 + 261700594886 + 39894741);
        expect(vis.weightedRate).toBeCloseTo(expected, 2);
        expect(vis.loans).toBe(856 + 2153 + 1);
        expect(months[0].noVis!.weightedRate).toBe(15.77);
    });

    it(`excluye de la tabla entidades con menos de ${MIN_LOANS} créditos`, () => {
        const months = buildMonths(rows, '2026-11-20');
        expect(months[0].vis!.entities.some((e) => e.entity === 'La Hipotecaria')).toBe(false);
    });

    it('incluye el mes del corte si el corte cae en sus últimos días', () => {
        expect(buildMonths(rows, '2026-11-28').map((m) => m.month)).toEqual(['2026-10', '2026-11']);
    });

    it('conserva solo los últimos N meses', () => {
        const many = Array.from({ length: 20 }, (_, i) => {
            const d = new Date(Date.UTC(2025, i, 1)).toISOString().slice(0, 7);
            return row(d, 'Banco', PRODUCTS.vis, 12, 1e9, 10);
        });
        const months = buildMonths(many, '2026-08-15', 13);
        expect(months).toHaveLength(13);
        expect(months.at(-1)!.month).toBe('2026-07');
    });

    it('normaliza espacios y mayúsculas en el nombre del producto', () => {
        const r = row('2026-10', 'Banco', '  Adquisición de vivienda VIS  (colocación en pesos) ', 12, 1e9, 10);
        expect(buildMonths([r], '2026-11-20')[0].vis?.weightedRate).toBe(12);
    });
});

describe('mergeSources', () => {
    it('para un mes repetido usa la primera fuente', () => {
        const recent = [row('2026-08', 'A', PRODUCTS.vis, 10, 1, 10)];
        const history = [row('2026-08', 'A', PRODUCTS.vis, 99, 1, 10), row('2026-07', 'A', PRODUCTS.vis, 11, 1, 10)];
        const merged = mergeSources([recent, history]);
        expect(merged).toHaveLength(2);
        expect(merged.find((r) => r.mes.startsWith('2026-08'))!.tm).toBe('10');
    });
});

describe('monthRange', () => {
    it('lista los meses entre dos fechas, cruzando el año', () => {
        expect(monthRange('2025-11-01', '2026-02-01')).toEqual(['2025-11', '2025-12', '2026-01']);
        expect(monthRange('2026-10-01', '2026-10-01')).toEqual([]);
    });
});

describe('mergeMonths', () => {
    const m = (month: string, rate: number): MonthData => ({ month, vis: { weightedRate: rate, amount: 1, loans: 1, entities: [] } });

    it('reutiliza meses guardados del histórico y da prioridad a los nuevos', () => {
        const saved = [m('2025-10', 1), m('2025-11', 2), m('2025-12', 3), m('2026-01', 4)];
        const fresh = [m('2026-01', 40), m('2026-02', 5)];
        const out = mergeMonths(fresh, saved, ['2025-11', '2025-12'], 13);
        expect(out.map((x) => [x.month, x.vis!.weightedRate])).toEqual([
            ['2025-11', 2],
            ['2025-12', 3],
            ['2026-01', 40],
            ['2026-02', 5],
        ]);
    });

    it('conserva solo los últimos N meses', () => {
        const saved = [m('2025-11', 2), m('2025-12', 3)];
        expect(mergeMonths([m('2026-01', 4)], saved, ['2025-11', '2025-12'], 2).map((x) => x.month)).toEqual(['2025-12', '2026-01']);
    });
});
