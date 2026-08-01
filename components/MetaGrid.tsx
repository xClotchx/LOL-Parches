"use client";

import { useState } from "react";
import type { ChampionSummary, Lane } from "@/types/lol";
import { LANE_LABEL, LANES } from "@/types/lol";
import ChampionCard from "./ChampionCard";

export default function MetaGrid({
  champions,
  onSelect,
}: {
  champions: ChampionSummary[];
  onSelect: (key: string) => void;
}) {
  const [lane, setLane] = useState<Lane | "ALL">("ALL");

  const filtered = champions
    .filter((c) => (lane === "ALL" ? true : c.mainLane === lane))
    .filter((c) => c.topPlayRate > 0)
    .sort((a, b) => b.topPlayRate - a.topPlayRate)
    .slice(0, 16);

  return (
    <section aria-labelledby="meta-heading">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2
            id="meta-heading"
            className="font-display text-hex-goldBright text-lg tracking-wide"
          >
            Más jugados del parche
          </h2>
          <p className="text-xs text-hex-mist">
            Ordenado por Play Rate real (Meraki Analytics), no por winrate —
            ver nota en el pie.
          </p>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto scroll-x-touch pb-3 -mx-4 px-4 sm:mx-0 sm:px-0">
        <RoleChip active={lane === "ALL"} onClick={() => setLane("ALL")}>
          Todos
        </RoleChip>
        {LANES.map((l) => (
          <RoleChip key={l} active={lane === l} onClick={() => setLane(l)}>
            {LANE_LABEL[l]}
          </RoleChip>
        ))}
      </div>

      <div className="flex gap-3 overflow-x-auto scroll-x-touch pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 sm:overflow-visible">
        {filtered.map((c) => (
          <ChampionCard key={c.id} champion={c} onSelect={onSelect} />
        ))}
        {filtered.length === 0 && (
          <p className="text-sm text-hex-mist py-6">
            Sin datos de play rate para esta línea en el parche actual.
          </p>
        )}
      </div>
    </section>
  );
}

function RoleChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`hex-focus shrink-0 rounded-full px-3 py-1.5 text-xs border transition-colors ${
        active
          ? "bg-hex-gold text-hex-void border-hex-gold font-semibold"
          : "border-hex-line text-hex-mist hover:text-hex-goldBright"
      }`}
    >
      {children}
    </button>
  );
}
