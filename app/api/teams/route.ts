import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const teams = [
  { sport: "Futbol", url: "https://v3.football.api-sports.io", search: "Fenerbahce" },
  { sport: "Erkek Basketbol", url: "https://v1.basketball.api-sports.io", search: "Fenerbahce" },
  { sport: "Kadın Basketbol", url: "https://v1.basketball.api-sports.io", search: "Fenerbahce" },
  { sport: "Kadın Voleybol", url: "https://v1.volleyball.api-sports.io", search: "Fenerbahce" }
];

export async function GET() {
  const key = process.env.SPORTS_API_KEY;
  if (!key) return NextResponse.json({ error: "API anahtarı bulunamadı." });

  const results = await Promise.all(teams.map(async team => {
    try {
      const response = await fetch(
        `${team.url}/teams?search=${encodeURIComponent(team.search)}`,
        { headers: { "x-apisports-key": key }, cache: "no-store" }
      );
      const data = await response.json();

      return {
        sport: team.sport,
        teams: (data.response || []).map((item: any) => ({
          id: item.team?.id ?? item.id,
          name: item.team?.name ?? item.name,
          country: item.team?.country ?? item.country,
          logo: item.team?.logo ?? item.logo
        })),
        errors: data.errors
      };
    } catch {
      return { sport: team.sport, teams: [], errors: ["Bağlantı hatası"] };
    }
  }));

  return NextResponse.json({ results });
}
