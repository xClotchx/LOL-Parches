import { NextResponse } from "next/server";
import { getChampionDetail } from "@/lib/statsApi";

export const revalidate = 1800; // 30 min, Edge cache de Vercel

export async function GET(
  _req: Request,
  { params }: { params: { key: string } }
) {
  const detail = await getChampionDetail(params.key);
  if (!detail) {
    return NextResponse.json({ error: "Campeón no encontrado" }, { status: 404 });
  }
  return NextResponse.json(detail);
}
