# loanprojections.com

Simulador de crédito hipotecario con abonos extraordinarios, por mercado: Colombia (`/co`), Portugal (`/pt`), España (`/es`) y EE. UU. (`/us`).

## Estructura

- `lib/engine/` — motor de cálculo puro (tasas, amortización con cuota fija, abonos, reducir plazo vs. reducir cuota), con pruebas.
- `lib/markets.ts` — configuración por mercado: idioma, moneda, separadores, tipos de tasa con su jerga local y valores de ejemplo.
- `lib/i18n/` — textos por mercado (es-CO, pt-PT, es-ES, en-US).
- `app/[market]/` — página de cada mercado, generada en servidor con metadata, hreflang y JSON-LD (FAQPage).
- `app/(home)/` — página x-default con selector de país. `middleware.ts` redirige `/` según el idioma del navegador.
- `components/Simulator/` — simulador (cliente): formulario, comparativo, gráfica, tabla y exportación a Excel.

## Agregar un mercado

1. Crear `lib/i18n/<locale>.ts` con el mismo esquema que `types.ts`.
2. Agregar la entrada en `MARKETS` y `DICTIONARIES` de `lib/markets.ts`.
3. Ajustar `marketFromAcceptLanguage` si aplica.

## Comandos

```bash
npm run dev    # desarrollo
npm test       # pruebas del motor y de mercados
npm run lint
npm run build
```
