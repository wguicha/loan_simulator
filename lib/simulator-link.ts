/**
 * Enlaces compartibles al simulador: /co?tasa=13.5&monto=200000000&plazo=20&periodico=1500000&cada=6
 * La tasa se interpreta como efectiva anual; el plazo en años.
 */
export interface SimulatorParams {
    tasa?: number;
    monto?: number;
    plazo?: number;
    mensual?: number;
    pct?: number;
    periodico?: number;
    cada?: 6 | 12;
    unico?: number;
    mes?: number;
    /** Comisión de amortización anticipada en % (solo mercados con comisión). */
    comissao?: number;
}

const KEYS: (keyof SimulatorParams)[] = ['tasa', 'monto', 'plazo', 'mensual', 'pct', 'periodico', 'cada', 'unico', 'mes', 'comissao'];
const EXTRA_KEYS: (keyof SimulatorParams)[] = ['mensual', 'pct', 'periodico', 'unico'];

export function simulatorHref(market: string, params: SimulatorParams): string {
    const sp = new URLSearchParams();
    for (const k of KEYS) {
        const v = params[k];
        if (v !== undefined) sp.set(k, String(v));
    }
    const q = sp.toString();
    return `/${market}${q ? `?${q}` : ''}`;
}

/**
 * Lee los parámetros válidos de una query string. Devuelve también si el enlace trae algún abono,
 * para que el simulador limpie los abonos de ejemplo que no vengan en el enlace.
 */
export function parseSimulatorParams(search: string): { params: SimulatorParams; hasExtras: boolean } {
    const sp = new URLSearchParams(search);
    const params: SimulatorParams = {};
    const num = (k: string, min: number, max: number) => {
        if (!sp.has(k)) return undefined;
        const v = Number(sp.get(k));
        return Number.isFinite(v) && v >= min && v <= max ? v : undefined;
    };
    params.tasa = num('tasa', 0.01, 99);
    params.monto = num('monto', 1, 1e13);
    params.plazo = num('plazo', 1, 50);
    params.mensual = num('mensual', 0, 1e12);
    params.pct = num('pct', 0, 500);
    params.periodico = num('periodico', 0, 1e12);
    const cada = num('cada', 6, 12);
    params.cada = cada === 6 || cada === 12 ? cada : undefined;
    params.unico = num('unico', 0, 1e13);
    params.mes = num('mes', 1, 600);
    params.comissao = num('comissao', 0, 5);
    for (const k of KEYS) if (params[k] === undefined) delete params[k];
    return { params, hasExtras: EXTRA_KEYS.some((k) => params[k] !== undefined) };
}
