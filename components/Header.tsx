"use client";

interface HeaderProps {
  patch: string;
  query: string;
  onQueryChange: (q: string) => void;
}

export default function Header({ patch, query, onQueryChange }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 hex-border border-x-0 border-t-0 backdrop-blur bg-hex-void/85">
      <div className="mx-auto max-w-6xl px-4 py-3 flex items-center gap-3 flex-wrap sm:flex-nowrap">
        <div className="flex items-center gap-2 shrink-0">
          <div className="h-8 w-8 rounded-sm bg-gradient-to-br from-hex-gold to-hex-arcane/40 flex items-center justify-center">
            <span className="text-hex-void font-display font-bold text-sm">
              H
            </span>
          </div>
          <div>
            <p className="font-display text-hex-goldBright text-sm leading-none tracking-wide">
              HEXSTATS
            </p>
            <p className="text-[10px] text-hex-mist leading-none mt-1">
              Parche {patch || "…"}
            </p>
          </div>
        </div>

        <div className="flex-1 min-w-[160px]">
          <input
            type="search"
            inputMode="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Buscar campeón…"
            aria-label="Buscar campeón"
            className="w-full hex-focus rounded-md bg-hex-abyss hex-border text-sm px-3 py-2 text-hex-goldBright placeholder:text-hex-mist/70 outline-none"
          />
        </div>
      </div>
    </header>
  );
}
