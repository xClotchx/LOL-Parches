// types/lol.ts
// Tipos derivados 1:1 de las respuestas reales de CommunityDragon y Meraki Analytics.
// No hay ningún campo aquí que represente un dato inventado: si Meraki/CDragon no
// lo exponen, no aparece en el tipo (ver README para el detalle de qué NO es real).

/** Roles de línea tal como los usa Meraki (championrates.json / champions.json) */
export type Lane = "TOP" | "JUNGLE" | "MIDDLE" | "BOTTOM" | "UTILITY";

export const LANES: Lane[] = ["TOP", "JUNGLE", "MIDDLE", "BOTTOM", "UTILITY"];

export const LANE_LABEL: Record<Lane, string> = {
  TOP: "Top",
  JUNGLE: "Jungla",
  MIDDLE: "Mid",
  BOTTOM: "ADC",
  UTILITY: "Support",
};

/** --- CommunityDragon: assets/imagen del campeón (real, sin mock) --- */
export interface CDragonChampionAsset {
  id: number;
  alias: string; // ej. "Aatrox"
  squarePortraitUrl: string; // ícono cuadrado listo para <img>
}

/** --- Meraki: un stat con escalado por nivel (real) --- */
export interface MerakiStatValue {
  flat: number;
  percent: number;
  perLevel: number;
  percentPerLevel: number;
}

export interface MerakiStats {
  health: MerakiStatValue;
  healthRegen: MerakiStatValue;
  mana: MerakiStatValue;
  manaRegen: MerakiStatValue;
  armor: MerakiStatValue;
  magicResistance: MerakiStatValue;
  attackDamage: MerakiStatValue;
  movespeed: MerakiStatValue;
  attackRange: MerakiStatValue;
  attackSpeed: MerakiStatValue;
  criticalStrikeDamage: MerakiStatValue;
}

export interface MerakiAbilityEffect {
  description: string;
}

export interface MerakiAbility {
  name: string;
  icon: string;
  effects: MerakiAbilityEffect[];
  blurb: string | null;
  cooldown: { modifiers: { values: number[] }[] } | null;
  cost: { modifiers: { values: number[] }[] } | null;
  damageType: string | null;
  targeting: string;
}

export interface MerakiAbilities {
  P: MerakiAbility[];
  Q: MerakiAbility[];
  W: MerakiAbility[];
  E: MerakiAbility[];
  R: MerakiAbility[];
}

export interface MerakiAttributeRatings {
  damage: number;
  toughness: number;
  control: number;
  mobility: number;
  utility: number;
  abilityReliance: number;
  difficulty: number;
}

/** Un campeón tal como lo devuelve champions.json de Meraki (real) */
export interface MerakiChampion {
  id: number;
  key: string; // nombre interno, ej "MonkeyKing"
  name: string; // nombre mostrado, ej "Wukong"
  title: string;
  icon: string;
  attackType: "MELEE" | "RANGED";
  resource: string;
  stats: MerakiStats;
  positions: Lane[]; // líneas reales donde se juega, según Meraki
  roles: string[]; // ej ["FIGHTER", "TANK"]
  attributeRatings: MerakiAttributeRatings;
  abilities: MerakiAbilities;
  patchLastChanged: string; // parche real del último balance change
  releaseDate: string;
}

/** championrates.json de Meraki: playRate real por campeón y línea (real) */
export type ChampionPlayRates = Record<
  string, // championId como string
  Partial<Record<Lane, { playRate: number }>>
>;

export interface ChampionRatesResponse {
  data: ChampionPlayRates;
  patch: string; // parche activo real, ej "16.3"
}

/** Modelo combinado que usa la UI: fusión de Meraki + CommunityDragon */
export interface ChampionSummary {
  id: number;
  key: string;
  name: string;
  title: string;
  iconUrl: string; // viene de CommunityDragon
  positions: Lane[];
  roles: string[];
  attackType: "MELEE" | "RANGED";
  attributeRatings: MerakiAttributeRatings;
  patchLastChanged: string;
  /** playRate máximo real entre todas sus líneas jugadas este parche */
  topPlayRate: number;
  /** línea con mayor playRate real */
  mainLane: Lane | null;
  changedThisPatch: boolean;
}

export interface ChampionDetail extends ChampionSummary {
  stats: MerakiStats;
  abilities: MerakiAbilities;
  laneRates: Partial<Record<Lane, number>>;
}
