import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        hex: {
          void: "#0A0E14", // fondo base, casi negro azulado
          abyss: "#0F1620", // fondo de tarjetas
          slate: "#141C2B", // fondo elevado
          line: "#232E42", // bordes
          mist: "#8A97AC", // texto secundario
          gold: "#C8AA6E", // acento dorado Hextech
          goldBright: "#F0E6D2",
          arcane: "#0AC8B9", // azul-verde arcano (acento frío)
          blue: "#1E3A5F",
        },
      },
      fontFamily: {
        display: ["'Beaufort for LOL'", "Georgia", "serif"],
        body: ["'Spiegel'", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "hex-radial":
          "radial-gradient(circle at 50% 0%, rgba(10,200,185,0.08), transparent 60%)",
      },
    },
  },
  plugins: [],
};
export default config;
