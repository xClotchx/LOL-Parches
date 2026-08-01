"use client";

import { useMemo, useState } from "react";
import type { ChampionSummary } from "@/types/lol";
import Header from "./Header";
import MetaGrid from "./MetaGrid";
import PatchChanges from "./PatchChanges";
import ChampionTable from "./ChampionTable";
import BuildDrawer from "./BuildDrawer";

export default function ExplorerClient({
  patch,
  champions,
}: {
  patch: string;
  champions: ChampionSummary[];
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (!query.trim()) return champions;
    const q = query.trim().toLowerCase();
    return champions.filter(
      (c) =>
        c.name.toLowerCase().includes(q) || c.title.toLowerCase().includes(q)
    );
  }, [champions, query]);

  return (
    <>
      <Header patch={patch} query={query} onQueryChange={setQuery} />

      <main className="mx-auto max-w-6xl px-4 py-6 flex flex-col gap-10">
        {query.trim() ? (
          <SearchResults results={filtered} onSelect={setSelected} />
        ) : (
          <>
            <MetaGrid champions={champions} onSelect={setSelected} />
            <PatchChanges
              champions={champions}
              patch={patch}
              onSelect={setSelected}
            />
          </>
        )}

        <ChampionTable champions={filtered} onSelect={setSelected} />

        <footer className="hex-border rounded-lg p-4 text-xs text-hex-mist leading-relaxed">
          <p className="text-hex-goldBright font-semibold mb-1">
            Sobre los datos de esta página
          </p>
          <p>
            Assets, campeones e íconos: CommunityDragon (extraídos en vivo
            del cliente de LoL). Stats, habilidades, roles y Play Rate:
            Meraki Analytics (championrates.json / champions.json), parche{" "}
            {patch}. No se muestran Win Rate, Ban Rate, Tier List ni
            builds/runas porque ninguna fuente gratuita legítima las expone
            hoy — mostrarlas implicaría inventar números o scrapear sitios
            que lo prohíben en sus términos de uso. Próxima ampliación
            natural: integrar la API oficial de Riot (Match-V5) para calcular
            winrate/banrate reales sobre partidas propias agregadas.
          </p>
        </footer>
      </main>

      <BuildDrawer championKey={selected} onClose={() => setSelected(null)} />
    </>
  );
}

function SearchResults({
  results,
  onSelect,
}: {
  results: ChampionSummary[];
  onSelect: (key: string) => void;
}) {
  return (
    <section>
      <h2 className="font-display text-hex-goldBright text-lg tracking-wide mb-3">
        Resultados
      </h2>
      <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-8 gap-3">
        {results.map((c) => (
          <button
            key={c.id}
            onClick={() => onSelect(c.key)}
            className="hex-focus hex-border rounded-lg p-2 flex flex-col items-center gap-1 hover:border-hex-gold/60"
          >
            <img
              src={c.iconUrl}
              alt={c.name}
              className="h-12 w-12 rounded object-cover"
            />
            <span className="text-[11px] text-hex-goldBright truncate w-full text-center">
              {c.name}
            </span>
          </button>
        ))}
        {results.length === 0 && (
          <p className="text-sm text-hex-mist col-span-full">
            No hay campeones que coincidan.
          </p>
        )}
      </div>
    </section>
  );
}
