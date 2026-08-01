// lib/statsApi.ts
// Única fuente para: stats de campeón, habilidades, roles/posiciones, patch activo
// y PLAY RATE real (Meraki Analytics / lolstaticdata).
//
// Importante (léelo antes de tocar este archivo):
// Meraki NO expone winrate ni banrate en ningún endpoint público gratuito.
// championrates.json solo trae `playRate` real por línea. No inventamos
// winrate/banrate a partir de otra cosa: si no está en la respuesta, no se muestra.
// Docs: https://github.com/meraki-analytics/lolstaticdata

import type {
  ChampionDetail,
  ChampionRatesResponse,
  ChampionSummary,
  Lane,
  MerakiChampion,
} from "@/types/lol";
import { getChampionAssets } from "./lolApi";

const MERAKI_CHAMPIONS_URL =
  "https://cdn.merakianalytics.com/riot/lol/resources/latest/en-US/champions.json";
const MERAKI_RATES_URL =
  "https://cdn.merakianalytics.com/riot/lol/resources/latest/en-US/championrates.json";

const REVALIDATE_SECONDS = 1800; // 30 min, según revalidación de Vercel pedida

async function fetchMerakiChampions(): Promise<Record<string, MerakiChampion>> {
  const res = await fetch(MERAKI_CHAMPIONS_URL, {
    next: { revalidate: REVALIDATE_SECONDS },
  });
  if (!res.ok) {
    throw new Error(`Meraki champions.json respondió ${res.status}`);
  }
  return res.json();
}

async function fetchMerakiRates(): Promise<ChampionRatesResponse> {
  const res = await fetch(MERAKI_RATES_URL, {
    next: { revalidate: REVALIDATE_SECONDS },
  });
  if (!res.ok) {
    throw new Error(`Meraki championrates.json respondió ${res.status}`);
  }
  return res.json();
}

/** Línea con mayor playRate real para un campeón dado, o null si no hay datos */
function mainLaneOf(
  rates: Partial<Record<Lane, { playRate: number }>> | undefined
): { lane: Lane | null; value: number } {
  if (!rates) return { lane: null, value: 0 };
  let best: Lane | null = null;
  let bestValue = 0;
  for (const [lane, entry] of Object.entries(rates) as [
    Lane,
    { playRate: number }
  ][]) {
    if (entry.playRate > bestValue) {
      bestValue = entry.playRate;
      best = lane;
    }
  }
  return { lane: best, value: bestValue };
}

/**
 * Catálogo combinado: patch activo real + campeones reales con playRate real
 * y assets reales de CommunityDragon. Todo fusionado del lado del servidor
 * para que la UI reciba un único modelo consistente.
 */
export async function getChampionCatalog(): Promise<{
  patch: string;
  champions: ChampionSummary[];
}> {
  const [merakiChamps, ratesResponse, assets] = await Promise.all([
    fetchMerakiChampions(),
    fetchMerakiRates(),
    getChampionAssets(),
  ]);

  const champions: ChampionSummary[] = Object.values(merakiChamps).map(
    (c) => {
      const rates = ratesResponse.data[String(c.id)];
      const { lane, value } = mainLaneOf(rates);
      const asset = assets.get(c.key);

      return {
        id: c.id,
        key: c.key,
        name: c.name,
        title: c.title,
        iconUrl: asset?.squarePortraitUrl ?? c.icon, // fallback real: icon de Meraki
        positions: c.positions,
        roles: c.roles,
        attackType: c.attackType,
        attributeRatings: c.attributeRatings,
        patchLastChanged: c.patchLastChanged,
        topPlayRate: value,
        mainLane: lane,
        changedThisPatch: c.patchLastChanged === ratesResponse.patch,
      };
    }
  );

  return { patch: ratesResponse.patch, champions };
}

/** Detalle completo (stats + kit de habilidades reales) de un campeón por su key */
export async function getChampionDetail(
  key: string
): Promise<ChampionDetail | null> {
  const [merakiChamps, ratesResponse, assets] = await Promise.all([
    fetchMerakiChampions(),
    fetchMerakiRates(),
    getChampionAssets(),
  ]);

  const c = merakiChamps[key];
  if (!c) return null;

  const rates = ratesResponse.data[String(c.id)];
  const { lane, value } = mainLaneOf(rates);
  const asset = assets.get(c.key);

  const laneRates: Partial<Record<Lane, number>> = {};
  if (rates) {
    for (const [l, entry] of Object.entries(rates) as [
      Lane,
      { playRate: number }
    ][]) {
      if (entry.playRate > 0) laneRates[l] = entry.playRate;
    }
  }

  return {
    id: c.id,
    key: c.key,
    name: c.name,
    title: c.title,
    iconUrl: asset?.squarePortraitUrl ?? c.icon,
    positions: c.positions,
    roles: c.roles,
    attackType: c.attackType,
    attributeRatings: c.attributeRatings,
    patchLastChanged: c.patchLastChanged,
    topPlayRate: value,
    mainLane: lane,
    changedThisPatch: c.patchLastChanged === ratesResponse.patch,
    stats: c.stats,
    abilities: c.abilities,
    laneRates,
  };
}
