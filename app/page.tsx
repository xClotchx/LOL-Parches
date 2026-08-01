import { getChampionCatalog } from "@/lib/statsApi";
import ExplorerClient from "@/components/ExplorerClient";

export const revalidate = 1800; // 30 min — Edge cache de Vercel, se auto-actualiza

export default async function Page() {
  const { patch, champions } = await getChampionCatalog();

  return <ExplorerClient patch={patch} champions={champions} />;
}
