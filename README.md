# Hexstats — Estadísticas reales de League of Legends

Prototipo funcional: Next.js 14 (App Router) + TypeScript + Tailwind, mobile-first,
estética Dark Mode Hextech (slate/zinc + dorado/azul-arcano).

## Fuentes de datos (100% reales, 0% mock)

| Dato | Fuente | Endpoint |
|---|---|---|
| Parche activo | Meraki Analytics | `championrates.json` → campo `patch` |
| Campeones, roles, posiciones, stats, kit de habilidades | Meraki Analytics | `champions.json` |
| Play Rate real por línea | Meraki Analytics | `championrates.json` |
| Íconos/assets de campeón | CommunityDragon | `v1/champion-summary.json` |

**Lo que este prototipo NO muestra, y por qué:** Win Rate, Ban Rate, Tier List y
builds/runas meta. Verifiqué en vivo ambos endpoints de Meraki antes de programar:
`champions.json` trae stats/habilidades/roles reales, y `championrates.json` trae
únicamente *play rate*. Ninguno de los dos expone winrate ni banrate. Esos números
solo existen hoy en sitios como u.gg, op.gg o lolalytics, que no ofrecen una API
pública gratuita — solo scraping no oficial que rompe sus términos de uso y se cae
con cada rediseño. Preferí construir algo 100% real y honesto antes que simular esos
datos con apariencia de reales.

## Cómo ejecutarlo

```bash
npm install
npm run dev
# http://localhost:3000
```

Requiere Node 18.18+ (recomendado 20 LTS).

## Desplegar en Vercel

```bash
npm i -g vercel   # si no lo tienes
vercel --prod
```

No hace falta configurar variables de entorno: ambas fuentes son públicas y
anónimas. La revalidación (`next: { revalidate: 1800 }` en `lib/lolApi.ts` y
`lib/statsApi.ts`, más `export const revalidate = 1800` en las rutas) hace que
Vercel Edge Cache vuelva a pedir los datos cada 30 minutos, así que el sitio
refleja un parche nuevo sin que nadie tenga que redeployar.

## Estructura

```
types/lol.ts            tipos calcados de las respuestas reales de las APIs
lib/lolApi.ts            CommunityDragon: assets/íconos
lib/statsApi.ts           Meraki: stats, habilidades, roles, play rate, patch
app/page.tsx              server component, fetch inicial + revalidación
app/api/champion/[key]/    detalle de un campeón bajo demanda (para el drawer)
components/
  Header.tsx               parche activo + buscador
  MetaGrid.tsx              "más jugados del parche" filtrable por rol
  PatchChanges.tsx          accordion de campeones tocados este parche
  ChampionTable.tsx         tabla ordenable con filtro por línea
  BuildDrawer.tsx           panel lateral: kit de habilidades + stats reales
  ExplorerClient.tsx        orquestador cliente (búsqueda, estado del drawer)
```

## Qué ampliaría primero

1. **Winrate/banrate reales vía Riot API oficial (Match-V5).** Es el único camino
   legítimo y estable: pedir una API key de desarrollador, samplear partidas
   recientes por región/elo con un cron (Vercel Cron o un worker separado —
   la Match-V5 API está limitada a ~100 requests/2min en la key personal, así
   que agregar suficientes partidas para un dataset representativo necesita
   throttling cuidadoso o una key de producción), calcular winrate/pickrate/banrate
   propios y cachearlos en una base de datos (Postgres/Redis), no en cada
   request. Esto es lo único que faltaría para completar honestamente la Tier
   List y el módulo de builds (runas/items reales por posición ganadora).
2. **Diff real de parche a parche.** Guardar un snapshot de `champions.json` en
   cada revalidación (ej. en Vercel KV) para poder mostrar "Q pasó de 80 a 70
   de daño" en vez de solo "este campeón cambió", que es lo máximo que se puede
   sacar de los datos actuales sin historial propio.
3. **Página de detalle por campeón con URL propia** (`/campeon/[key]`) en vez de
   drawer, para SEO y para poder compartir un link directo a un kit.
4. **Comparador de dos campeones lado a lado** usando los mismos datos reales
   que ya trae `ChampionDetail`.
