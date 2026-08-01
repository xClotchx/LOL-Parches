"use client";

import { useState } from "react";
import Image from "next/image";
import type { ChampionSummary } from "@/types/lol";

export default function PatchChanges({
  champions,
  patch,
  onSelect,
}: {
  champions: ChampionSummary[];
  patch: string;
  onSelect: (key: string) => void;
}) {
  const changed = champions.filter((c) => c.changedThisPatch);
  const [openKey, setOpenKey] = useState<string | null>(null);

  return (
    <section aria-labelledby="patch-heading">
      <h2
        id="patch-heading"
        className="font-display text-hex-goldBright text-lg tracking-wide mb-1"
      >
        Tocados en el parche {patch}
      </h2>
      <p className="text-xs text-hex-mist mb-3">
        Campeones cuyo <code>patchLastChanged</code> real coincide con el
        parche activo. Se muestra su kit actual completo; el detalle de
        qué número subió o bajó requeriría comparar contra un snapshot del
        parche anterior (ver &quot;Cómo ampliaría esto&quot; al final).
      </p>

      {changed.length === 0 && (
        <p className="text-sm text-hex-mist hex-border rounded-lg p-4">
          Ningún campeón registra cambios en el parche {patch} todavía.
        </p>
      )}

      <div className="flex flex-col gap-2">
        {changed.slice(0, 12).map((c) => {
          const open = openKey === c.key;
          return (
            <div key={c.id} className="hex-border rounded-lg overflow-hidden">
              <button
                onClick={() => setOpenKey(open ? null : c.key)}
                aria-expanded={open}
                className="hex-focus w-full flex items-center gap-3 p-3 text-left"
              >
                <div className="relative h-10 w-10 rounded overflow-hidden shrink-0">
                  <Image
                    src={c.iconUrl}
                    alt={c.name}
                    fill
                    sizes="40px"
                    unoptimized
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-hex-goldBright truncate">
                    {c.name}
                  </p>
                  <p className="text-[11px] text-hex-mist truncate">
                    {c.title}
                  </p>
                </div>
                <span className="text-hex-arcane text-xs">
                  {open ? "▲" : "▼"}
                </span>
              </button>
              {open && (
                <div className="px-3 pb-3 flex items-center justify-between gap-2">
                  <p className="text-xs text-hex-mist">
                    Roles: {c.roles.join(", ")}
                  </p>
                  <button
                    onClick={() => onSelect(c.key)}
                    className="hex-focus text-xs text-hex-arcane underline decoration-dotted"
                  >
                    Ver kit completo →
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
