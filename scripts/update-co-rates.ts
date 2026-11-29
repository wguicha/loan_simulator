/**
 * Descarga las tasas de crédito de vivienda (formato 414, Superfinanciera) desde datos.gov.co
 * y escribe data/co-rates.json. Lo ejecuta el workflow .github/workflows/update-co-rates.yml.
 *
 * Uso: node scripts/update-co-rates.ts
 */
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { buildMonths, mergeSources, PRODUCTS, type ApiRow, type CoRatesFile } from '../lib/co-rates/aggregate.ts';

const BASE = 'https://www.datos.gov.co/resource';
const RECENT = 'qzsc-9esp'; // Tasas de interés activas por tipo de crédito – últimos dos meses
const HISTORY = 'w9zh-vetq'; // Tasas de interés activas por tipo de crédito – histórico
const OUT = new URL('../data/co-rates.json', import.meta.url);
const KEEP_MONTHS = 13;

async function get<T>(dataset: string, params: Record<string, string>, attempts = 4): Promise<T> {
    const url = `${BASE}/${dataset}.json?${new URLSearchParams(params)}`;
    for (let i = 1; ; i++) {
        try {
            const res = await fetch(url, { signal: AbortSignal.timeout(240_000) });
            if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
            return (await res.json()) as T;
        } catch (err) {
            if (i >= attempts) throw err;
            console.warn(`Intento ${i} falló para ${dataset}: ${err}. Reintentando…`);
            await new Promise((r) => setTimeout(r, 5_000 * i));
        }
    }
}

function grouped(from: string, to: string): Record<string, string> {
    return {
        $select:
            'date_trunc_ym(fecha_corte) as mes, nombre_entidad, producto_de_cr_dito, ' +
            'sum(tasa_efectiva_promedio * montos_desembolsados) as tm, sum(montos_desembolsados) as monto, ' +
            'sum(numero_de_creditos) as n',
        $where: `producto_de_cr_dito in ('${PRODUCTS.noVis}', '${PRODUCTS.vis}') AND fecha_corte >= '${from}' AND fecha_corte < '${to}'`,
        $group: 'mes, nombre_entidad, producto_de_cr_dito',
        $limit: '50000',
    };
}

const ymd = (d: Date) => d.toISOString().slice(0, 10);

async function main() {
    const [{ m: recentMax, mi: recentMin }] = await get<{ m: string; mi: string }[]>(RECENT, {
        $select: 'max(fecha_corte) as m, min(fecha_corte) as mi',
    });
    const lastCutoff = recentMax.slice(0, 10);
    const now = new Date(`${lastCutoff}T00:00:00Z`);
    const from = ymd(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - KEEP_MONTHS, 1)));
    const recentStart = `${recentMin.slice(0, 7)}-01`;

    console.log(`Último corte: ${lastCutoff}. Reciente desde ${recentStart}; histórico desde ${from}.`);
    const recent = await get<ApiRow[]>(RECENT, grouped(recentStart, '2100-01-01'));
    const history = from < recentStart ? await get<ApiRow[]>(HISTORY, grouped(from, recentStart)) : [];

    const months = buildMonths(mergeSources([recent, history]), lastCutoff, KEEP_MONTHS);
    if (months.length === 0) throw new Error('La consulta no devolvió meses completos; no se actualiza el archivo.');

    const file: CoRatesFile = {
        source: {
            name: 'Superintendencia Financiera de Colombia — Tasas de interés activas por tipo de crédito (formato 414)',
            datasets: [RECENT, HISTORY],
            url: 'https://www.datos.gov.co/d/qzsc-9esp',
        },
        generatedAt: new Date().toISOString(),
        lastCutoff,
        months,
    };

    // Solo reescribe si cambian los datos (no por la fecha de generación).
    if (existsSync(OUT)) {
        const prev = JSON.parse(readFileSync(OUT, 'utf8')) as CoRatesFile;
        if (JSON.stringify(prev.months) === JSON.stringify(file.months) && prev.lastCutoff === file.lastCutoff) {
            console.log('Sin cambios en los datos.');
            return;
        }
    }
    writeFileSync(OUT, `${JSON.stringify(file, null, 2)}\n`);
    const last = months[months.length - 1];
    console.log(
        `Escrito ${months.length} meses (${months[0].month} → ${last.month}). ` +
            `No VIS ${last.noVis?.weightedRate}% · VIS ${last.vis?.weightedRate}%`,
    );
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
