/**
 * Agregación de tasas de crédito de vivienda (formato 414 de la Superfinanciera, vía datos.gov.co).
 * Funciones puras: reciben filas ya agrupadas por la API (mes × entidad × producto) y producen
 * el archivo que consume la página /co/tasas-credito-hipotecario.
 */

export const PRODUCTS = {
    noVis: 'Adquisición de vivienda no vis (colocación en pesos)',
    vis: 'Adquisición de vivienda vis (colocación en pesos)',
} as const;

export type ProductKey = keyof typeof PRODUCTS;

/** Fila tal como la devuelve la consulta agrupada de Socrata (todos los valores llegan como texto). */
export interface ApiRow {
    mes: string; // "2026-10-01T00:00:00.000"
    nombre_entidad: string;
    producto_de_cr_dito: string;
    tm: string; // suma de tasa × monto
    monto: string; // suma de montos desembolsados
    n: string; // número de créditos
}

export interface EntityRate {
    entity: string;
    /** Tasa efectiva anual ponderada por monto, en %. */
    rate: number;
    /** Monto desembolsado en el mes, en pesos. */
    amount: number;
    loans: number;
}

export interface ProductMonth {
    /** Promedio ponderado del sistema, en % EA. */
    weightedRate: number;
    amount: number;
    loans: number;
    entities: EntityRate[];
}

export interface MonthData {
    month: string; // "2026-10"
    noVis?: ProductMonth;
    vis?: ProductMonth;
}

export interface CoRatesFile {
    source: { name: string; datasets: string[]; url: string };
    generatedAt: string;
    /** Última fecha de corte semanal disponible en la fuente. */
    lastCutoff: string;
    /** Meses completos, del más antiguo al más reciente. */
    months: MonthData[];
}

/** Mínimo de créditos para que una entidad aparezca en la tabla del mes (evita tasas de 1 solo crédito). */
export const MIN_LOANS = 5;

const round = (x: number, d = 2) => Math.round(x * 10 ** d) / 10 ** d;

function productKey(name: string): ProductKey | null {
    const clean = name.replace(/\s+/g, ' ').trim().toLowerCase();
    if (clean === PRODUCTS.noVis.toLowerCase()) return 'noVis';
    if (clean === PRODUCTS.vis.toLowerCase()) return 'vis';
    return null;
}

/**
 * Une filas de varias fuentes. Si un mismo mes aparece en más de una, se usa la primera fuente
 * que lo traiga (la lista se pasa de la más reciente a la más antigua).
 */
export function mergeSources(sources: ApiRow[][]): ApiRow[] {
    const seen = new Set<string>();
    const out: ApiRow[] = [];
    for (const rows of sources) {
        const monthsHere = new Set(rows.map((r) => r.mes.slice(0, 7)));
        const fresh = Array.from(monthsHere).filter((m) => !seen.has(m));
        for (const r of rows) if (fresh.includes(r.mes.slice(0, 7))) out.push(r);
        fresh.forEach((m) => seen.add(m));
    }
    return out;
}

/**
 * Construye los meses a partir de las filas agrupadas.
 * @param lastCutoff última fecha de corte (YYYY-MM-DD); el mes que la contiene se descarta por incompleto,
 *   salvo que el corte caiga en los últimos 3 días del mes.
 * @param keepMonths cuántos meses completos conservar.
 */
export function buildMonths(rows: ApiRow[], lastCutoff: string, keepMonths = 13): MonthData[] {
    const byMonth = new Map<string, Map<ProductKey, Map<string, { tm: number; amount: number; loans: number }>>>();
    for (const r of rows) {
        const key = productKey(r.producto_de_cr_dito);
        if (!key) continue;
        const month = r.mes.slice(0, 7);
        const amount = Number(r.monto);
        const tm = Number(r.tm);
        const loans = Number(r.n);
        if (!Number.isFinite(amount) || amount <= 0 || !Number.isFinite(tm)) continue;
        const products = byMonth.get(month) ?? new Map();
        const entities = products.get(key) ?? new Map();
        const name = r.nombre_entidad.trim();
        const prev = entities.get(name) ?? { tm: 0, amount: 0, loans: 0 };
        entities.set(name, { tm: prev.tm + tm, amount: prev.amount + amount, loans: prev.loans + loans });
        products.set(key, entities);
        byMonth.set(month, products);
    }

    const cutoff = new Date(`${lastCutoff}T00:00:00Z`);
    const lastDay = new Date(Date.UTC(cutoff.getUTCFullYear(), cutoff.getUTCMonth() + 1, 0)).getUTCDate();
    const cutoffMonth = lastCutoff.slice(0, 7);
    const cutoffMonthComplete = lastDay - cutoff.getUTCDate() < 3;

    const months = Array.from(byMonth.keys())
        .filter((m) => m < cutoffMonth || (m === cutoffMonth && cutoffMonthComplete))
        .sort()
        .slice(-keepMonths);

    return months.map((month) => {
        const data: MonthData = { month };
        for (const key of ['noVis', 'vis'] as ProductKey[]) {
            const entities = byMonth.get(month)?.get(key);
            if (!entities || entities.size === 0) continue;
            let tm = 0;
            let amount = 0;
            let loans = 0;
            const list: EntityRate[] = [];
            for (const [entity, v] of Array.from(entities.entries())) {
                tm += v.tm;
                amount += v.amount;
                loans += v.loans;
                if (v.loans >= MIN_LOANS) {
                    list.push({ entity, rate: round(v.tm / v.amount), amount: Math.round(v.amount), loans: v.loans });
                }
            }
            list.sort((a, b) => a.rate - b.rate || b.amount - a.amount);
            data[key] = { weightedRate: round(tm / amount), amount: Math.round(amount), loans, entities: list };
        }
        return data;
    });
}

/** Meses YYYY-MM desde `from` (incluido) hasta `to` (excluido); ambos como YYYY-MM o YYYY-MM-DD. */
export function monthRange(from: string, to: string): string[] {
    const out: string[] = [];
    let [y, m] = from.slice(0, 7).split('-').map(Number);
    const end = to.slice(0, 7);
    for (;;) {
        const key = `${y}-${String(m).padStart(2, '0')}`;
        if (key >= end) return out;
        out.push(key);
        m += 1;
        if (m > 12) {
            m = 1;
            y += 1;
        }
    }
}

/**
 * Une los meses recién calculados con los que ya estaban guardados.
 * Los recién calculados tienen prioridad; de los guardados solo se usan los que aparecen en `reuse`.
 */
export function mergeMonths(fresh: MonthData[], saved: MonthData[], reuse: string[], keepMonths = 13): MonthData[] {
    const allowed = new Set(reuse);
    const byMonth = new Map<string, MonthData>();
    for (const m of saved) if (allowed.has(m.month)) byMonth.set(m.month, m);
    for (const m of fresh) byMonth.set(m.month, m);
    return Array.from(byMonth.keys())
        .sort()
        .slice(-keepMonths)
        .map((k) => byMonth.get(k)!);
}
