"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import type { ChampionSummary, Lane } from "@/types/lol";
import { LANE_LABEL, LANES } from "@/types/lol";

type SortKey = "name" | "playRate" | "difficulty" | "damage";

export default function ChampionTable({
  champions,
  onSelect,
}: {
  champions: ChampionSummary[];
  onSelect: (key: string) => void;
}) {
  const [lane, setLane] = useState<Lane | "ALL">("ALL");
  const [sortKey, setSortKey] = useState<SortKey>("playRate");
  const [asc, setAsc] = useState(false);

  const rows = useMemo(() => {
    let list = champions.filter((c) =>
      lane === "ALL" ? true : c.positions.includes(lane)
    );
    list = [...list].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "name") cmp = a.name.localeCompare(b.name);
      if (sortKey === "playRate") cmp = a.topPlayRate - b.topPlayRate;
      if (sortKey === "difficulty")
        cmp = a.attributeRatings.difficulty - b.attributeRatings.difficulty;
      if (sortKey === "damage")
        cmp = a.attributeRatings.damage - b.attributeRatings.damage;
      return asc ? cmp : -cmp;
    });
    return list;
  }, [champions, lane, sortKey, asc]);

  function toggleSort(key: SortKey) {
    if (key === sortKey) setAsc((v) => !v);
    else {
      setSortKey(key);
      setAsc(false);
    }
  }

  return (
    <section aria-labelledby="table-heading">
      <div className="flex items-center justify-between mb-1">
        <h2
          id="table-heading"
          className="font-display text-hex-goldBright text-lg tracking-wide"
        >
          Todos los campeones
        </h2>
        <span className="text-xs text-hex-mist">{rows.length} resultados</span>
      </div>
      <p className="text-xs text-hex-mist mb-3">
        Sin columnas de Win Rate / Ban Rate / Tier: Meraki y CommunityDragon no
        las exponen de forma gratuita. Ver nota al final de la página.
      </p>

      <div className="flex gap-2 overflow-x-auto scroll-x-touch pb-3 -mx-4 px-4 sm:mx-0 sm:px-0">
        <button
          onClick={() => setLane("ALL")}
          className={`hex-focus shrink-0 rounded-full px-3 py-1.5 text-xs border ${
            lane === "ALL"
              ? "bg-hex-gold text-hex-void border-hex-gold font-semibold"
              : "border-hex-line text-hex-mist"
          }`}
        >
          Todas las líneas
        </button>
        {LANES.map((l) => (
          <button
            key={l}
            onClick={() => setLane(l)}
            className={`hex-focus shrink-0 rounded-full px-3 py-1.5 text-xs border ${
              lane === l
                ? "bg-hex-gold text-hex-void border-hex-gold font-semibold"
                : "border-hex-line text-hex-mist"
            }`}
          >
            {LANE_LABEL[l]}
          </button>
        ))}
      </div>

      <div className="hex-border rounded-lg overflow-x-auto scroll-x-touch">
        <table className="w-full text-sm min-w-[560px]">
          <thead>
            <tr className="text-left text-hex-mist border-b border-hex-line">
              <Th onClick={() => toggleSort("name")} active={sortKey === "name"} asc={asc}>
                Campeón
              </Th>
              <Th onClick={() => toggleSort("playRate")} active={sortKey === "playRate"} asc={asc}>
                Play Rate
              </Th>
              <Th onClick={() => toggleSort("difficulty")} active={sortKey === "difficulty"} asc={asc}>
                Dificultad
              </Th>
              <Th onClick={() => toggleSort("damage")} active={sortKey === "damage"} asc={asc}>
                Daño
              </Th>
              <th className="px-3 py-2 font-medium">Líneas</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr
                key={c.id}
                onClick={() => onSelect(c.key)}
                className="border-b border-hex-line/60 last:border-0 hover:bg-hex-slate/60 cursor-pointer"
              >
                <td className="px-3 py-2">
                  <div className="flex items-center gap-2">
                    <div className="relative h-8 w-8 rounded overflow-hidden shrink-0">
                      <Image
                        src={c.iconUrl}
                        alt={c.name}
                        fill
                        sizes="32px"
                        unoptimized
                      />
                    </div>
                    <span className="font-medium text-hex-goldBright whitespace-nowrap">
                      {c.name}
                    </span>
                  </div>
                </td>
                <td className="px-3 py-2 font-mono text-hex-arcane">
                  {c.topPlayRate.toFixed(1)}%
                </td>
                <td className="px-3 py-2">
                  <Dots value={c.attributeRatings.difficulty} />
                </td>
                <td className="px-3 py-2">
                  <Dots value={c.attributeRatings.damage} />
                </td>
                <td className="px-3 py-2 text-hex-mist text-xs">
                  {c.positions.map((p) => LANE_LABEL[p]).join(" · ") || "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Th({
  children,
  onClick,
  active,
  asc,
}: {
  children: React.ReactNode;
  onClick: () => void;
  active: boolean;
  asc: boolean;
}) {
  return (
    <th className="px-3 py-2 font-medium">
      <button
        onClick={onClick}
        className="hex-focus flex items-center gap-1 whitespace-nowrap"
      >
        {children}
        {active && <span className="text-hex-gold">{asc ? "↑" : "↓"}</span>}
      </button>
    </th>
  );
}

function Dots({ value }: { value: number }) {
  // attributeRatings de Meraki van típicamente 0-3 (a veces hasta ~10 en abilityReliance,
  // pero difficulty/damage se mueven en un rango chico); clamp visual defensivo.
  const filled = Math.max(0, Math.min(3, Math.round(value)));
  return (
    <div className="flex gap-0.5" aria-label={`${value} de 3`}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={`h-1.5 w-1.5 rounded-full ${
            i < filled ? "bg-hex-gold" : "bg-hex-line"
          }`}
        />
      ))}
    </div>
  );
}
