// lib/lolApi.ts
// Única fuente para: assets/imágenes de campeones (CommunityDragon).
// CommunityDragon distribuye directamente los archivos extraídos del cliente de LoL,
// por lo tanto refleja siempre el parche activo sin intervención manual.
//
// Doc: https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/champion-summary.json

import type { CDragonChampionAsset } from "@/types/lol";

const CDRAGON_BASE =
  "https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default";

const REVALIDATE_SECONDS = 1800; // 30 min — ver requisito de Vercel Edge Cache

interface RawCDragonChampionSummary {
  id: number;
  alias: string;
  name: string;
  squarePortraitPath: string; // ruta interna estilo /lol-game-data/assets/...
}

/**
 * Devuelve el catálogo completo de campeones con su ícono cuadrado real,
 * directamente desde el cliente de LoL vía CommunityDragon.
 */
export async function getChampionAssets(): Promise<
  Map<string, CDragonChampionAsset>
> {
  const res = await fetch(`${CDRAGON_BASE}/v1/champion-summary.json`, {
    next: { revalidate: REVALIDATE_SECONDS },
  });

  if (!res.ok) {
    throw new Error(
      `CommunityDragon champion-summary.json respondió ${res.status}`
    );
  }

  const raw: RawCDragonChampionSummary[] = await res.json();
  const map = new Map<string, CDragonChampionAsset>();

  for (const champ of raw) {
    if (champ.id <= 0) continue; // -1 = "None", filtrar entradas técnicas
    map.set(champ.alias, {
      id: champ.id,
      alias: champ.alias,
      // squarePortraitPath ya viene con formato de URL absoluta en /plugins/...
      squarePortraitUrl: champ.squarePortraitPath.startsWith("http")
        ? champ.squarePortraitPath
        : `${CDRAGON_BASE}${champ.squarePortraitPath.replace(
            "/lol-game-data/assets",
            ""
          )}`,
    });
  }

  return map;
}

/** URL directa a un ícono de habilidad servido por CommunityDragon (real, sin mock) */
export function abilityIconUrl(path: string): string {
  return path; // Meraki ya entrega URLs absolutas de cdn.communitydragon.org
}
