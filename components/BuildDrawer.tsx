"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import type { ChampionDetail } from "@/types/lol";
import { LANE_LABEL } from "@/types/lol";

const SLOT_ORDER: (keyof ChampionDetail["abilities"])[] = [
  "P",
  "Q",
  "W",
  "E",
  "R",
];

export default function BuildDrawer({
  championKey,
  onClose,
}: {
  championKey: string | null;
  onClose: () => void;
}) {
  const [detail, setDetail] = useState<ChampionDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!championKey) {
      setDetail(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetch(`/api/champion/${championKey}`)
      .then((r) => {
        if (!r.ok) throw new Error("No se pudo cargar el campeón");
        return r.json();
      })
      .then((d) => {
        if (!cancelled) setDetail(d);
      })
      .catch((e) => {
        if (!cancelled) setError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [championKey]);

  const open = !!championKey;

  return (
    <div
      className={`fixed inset-0 z-40 transition-opacity ${
        open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
      }`}
      aria-hidden={!open}
    >
      <button
        aria-label="Cerrar"
        onClick={onClose}
        className="absolute inset-0 bg-black/60"
      />
      <div
        role="dialog"
        aria-modal="true"
        className={`absolute right-0 top-0 h-full w-full sm:w-[440px] bg-hex-abyss border-l border-hex-line overflow-y-auto transition-transform duration-200 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="p-4 flex items-center justify-between hex-border border-x-0 border-t-0">
          <p className="font-display text-hex-goldBright tracking-wide">
            Guía de habilidades
          </p>
          <button
            onClick={onClose}
            className="hex-focus text-hex-mist hover:text-hex-goldBright text-sm"
          >
            Cerrar ✕
          </button>
        </div>

        {loading && (
          <p className="p-4 text-sm text-hex-mist">Cargando datos reales…</p>
        )}
        {error && <p className="p-4 text-sm text-red-400">{error}</p>}

        {detail && (
          <div className="p-4 flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <div className="relative h-16 w-16 rounded-md overflow-hidden hex-border">
                <Image
                  src={detail.iconUrl}
                  alt={detail.name}
                  fill
                  sizes="64px"
                  unoptimized
                />
              </div>
              <div>
                <p className="font-display text-hex-goldBright text-lg leading-tight">
                  {detail.name}
                </p>
                <p className="text-xs text-hex-mist">{detail.title}</p>
                <p className="text-[11px] text-hex-arcane mt-0.5">
                  {detail.attackType === "MELEE" ? "Cuerpo a cuerpo" : "A distancia"}
                  {" · "}
                  {detail.positions.map((p) => LANE_LABEL[p]).join(", ") || "Sin línea principal"}
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-hex-mist uppercase tracking-wide mb-2">
                Popularidad real por línea (parche {detail.patchLastChanged})
              </p>
              <div className="flex flex-wrap gap-2">
                {Object.entries(detail.laneRates).length === 0 && (
                  <span className="text-xs text-hex-mist">Sin registros este parche.</span>
                )}
                {Object.entries(detail.laneRates).map(([lane, rate]) => (
                  <span
                    key={lane}
                    className="text-xs hex-border rounded-full px-2.5 py-1 text-hex-goldBright"
                  >
                    {LANE_LABEL[lane as keyof typeof LANE_LABEL]}: {rate.toFixed(1)}%
                  </span>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-hex-mist uppercase tracking-wide mb-2">
                Stats base reales (nivel 1 → por nivel)
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <Stat label="Vida" v={detail.stats.health} />
                <Stat label="Armadura" v={detail.stats.armor} />
                <Stat label="Res. Mágica" v={detail.stats.magicResistance} />
                <Stat label="Daño de ataque" v={detail.stats.attackDamage} />
                <Stat label="Velocidad ataque" v={detail.stats.attackSpeed} decimals={3} />
                <Stat label="Rango de ataque" v={detail.stats.attackRange} flatOnly />
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-hex-mist uppercase tracking-wide mb-2">
                Kit de habilidades (orden real P / Q / W / E / R)
              </p>
              <div className="flex flex-col gap-2">
                {SLOT_ORDER.map((slot) => {
                  const ability = detail.abilities[slot]?.[0];
                  if (!ability) return null;
                  return (
                    <div key={slot} className="hex-border rounded-lg p-3 flex gap-3">
                      <div className="relative h-10 w-10 rounded overflow-hidden shrink-0 hex-border">
                        <Image
                          src={ability.icon}
                          alt={ability.name}
                          fill
                          sizes="40px"
                          unoptimized
                        />
                        <span className="absolute bottom-0 right-0 bg-hex-void/80 text-hex-gold text-[9px] px-1 font-bold">
                          {slot}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-hex-goldBright">
                          {ability.name}
                        </p>
                        <p className="text-xs text-hex-mist leading-snug mt-0.5">
                          {ability.blurb ?? ability.effects[0]?.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="hex-border rounded-lg p-3 bg-hex-slate/40">
              <p className="text-xs font-semibold text-hex-goldBright mb-1">
                Items, runas y hechizos meta
              </p>
              <p className="text-xs text-hex-mist leading-snug">
                No se muestran aquí: no existe una API pública gratuita con
                builds reales por parche (u.gg / op.gg / lolalytics no
                publican una). Añadir esto correctamente requiere la API
                oficial de Riot (Match-V5) agregando partidas propias, o un
                acuerdo con un proveedor de stats — ver la sección
                &quot;próxima ampliación&quot; más abajo en la página.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({
  label,
  v,
  decimals = 0,
  flatOnly = false,
}: {
  label: string;
  v: { flat: number; perLevel: number };
  decimals?: number;
  flatOnly?: boolean;
}) {
  return (
    <div className="hex-border rounded-md px-2.5 py-1.5">
      <p className="text-hex-mist">{label}</p>
      <p className="text-hex-goldBright font-mono">
        {v.flat.toFixed(decimals)}
        {!flatOnly && v.perLevel > 0 && (
          <span className="text-hex-arcane"> +{v.perLevel.toFixed(decimals)}/lv</span>
        )}
      </p>
    </div>
  );
}
