import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hexstats — Estadísticas reales de LoL",
  description:
    "Campeones, stats y meta de League of Legends con datos reales de CommunityDragon y Meraki Analytics.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="bg-hex-void bg-hex-radial min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
