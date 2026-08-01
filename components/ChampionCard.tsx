"use client";

import Image from "next/image";
import type { ChampionSummary } from "@/types/lol";
import { LANE_LABEL } from "@/types/lol";

export default function ChampionCard({
  champion,
  onSelect,
}: {
  champion: ChampionSummary;
  onSelect: (key: string) => void;
}) {
  return (
    <button
      onClick={() => onSelect(champion.key)}
      className="hex-focus hex-border rounded-lg p-3 flex flex-col items-center gap-2 shrink-0 w-28 sm:w-32 text-left hover:border-hex-gold/60 transition-colors"
    >
      <div className="relative h-16 w-16 sm:h-20 sm:w-20 rounded-md overflow-hidden hex-border">
        <Image
          src={champion.iconUrl}
          alt={champion.name}
          fill
          sizes="80px"
          className="object-cover"
          unoptimized
        />
      </div>
      <div className="text-center w-full">
        <p className="text-xs font-semibold text-hex-goldBright truncate w-full">
          {champion.name}
        </p>
        <p className="text-[10px] text-hex-mist">
          {champion.mainLane ? LANE_LABEL[champion.mainLane] : "—"}
        </p>
        <p className="text-[10px] text-hex-arcane font-mono">
          {champion.topPlayRate.toFixed(1)}% PR
        </p>
      </div>
    </button>
  );
}
