import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const teams = [
  { name: "Fenerbahçe", sport: "Futbol", id: 611, base: "https://v3.football.api-sports.io", endpoint: "fixtures" },
  { name: "Fenerbahçe Beko", sport: "Erkek Basketbol", id: 1270, base: "https://v1.basketball.api-sports.io", endpoint: "games" },
  { name: "Fenerbahçe Opet", sport: "Kadın Basketbol", id: 1257, base: "https://v1.basketball.api-sports.io", endpoint: "games" },
  { name: "Fenerbahçe Medicana", sport: "Kadın Voleybol", id: 1293, base: "https://v1.volleyball.api-sports.io", endpoint: "games" }
];

export async function GET() {
  const key = process.env.SPORTS_API_KEY;
  if (!key) return NextResponse.json({ error: "API anahtarı bulunamadı." }, { status: 500 });

  const results = await Promise.all(teams.map(async team => {
    try {
      const response = await fetch(
        `${team.base}/${team.endpoint}?team=${team.id}&season=2026`,
        { headers: { "x-apisports-key": key }, cache: "no-store" }
      );
      const data = await response.json();

      return {
        team: team.name,
        sport: team.sport,
        status: response.status,
        errors: data.errors,
        matches: (data.response || []).map((item: any) => {
          const fixture = item.fixture || item;
          const home = item.teams?.home || item.home || {};
          const away = item.teams?.away || item.away || {};
          const scores = item.goals || item.scores || {};
          const date = fixture.date || item.date || item.time || null;
          const status = fixture.status?.long || fixture.status?.short || item.status?.long || item.status || "";
          return {
            id: fixture.id || item.id,
            date,
            home: home.name || home.team?.name || "Ev sahibi",
            away: away.name || away.team?.name || "Deplasman",
            homeScore: scores.home?.total ?? scores.home ?? null,
            awayScore: scores.away?.total ?? scores.away ?? null,
            status: typeof status === "object" ? JSON.stringify(status) : status
          };
        })
      };
    } catch {
      return { team: team.name, sport: team.sport, matches: [], error: "Bağlantı hatası" };
    }
  }));

  return NextResponse.json({ results });
}
