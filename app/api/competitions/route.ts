import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const competitions = [
  { sport: "Erkek Futbol", url: "https://v3.football.api-sports.io", names: ["Super Lig", "Turkish Cup", "Super Cup"], turkey: true },
  { sport: "Erkek Futbol", url: "https://v3.football.api-sports.io", names: ["UEFA Champions League"], turkey: false },
  { sport: "Erkek Basketbol", url: "https://v1.basketball.api-sports.io", names: ["Basketball Super League", "Turkish Cup"], turkey: true },
  { sport: "Erkek Basketbol", url: "https://v1.basketball.api-sports.io", names: ["Euroleague"], turkey: false },
  { sport: "Kadın Basketbol", url: "https://v1.basketball.api-sports.io", names: ["Women's Basketball Super League"], turkey: true },
  { sport: "Kadın Basketbol", url: "https://v1.basketball.api-sports.io", names: ["Euroleague Women"], turkey: false },
  { sport: "Kadın Voleybol", url: "https://v1.volleyball.api-sports.io", names: ["Sultanlar Ligi", "Turkish Cup"], turkey: true },
  { sport: "Kadın Voleybol", url: "https://v1.volleyball.api-sports.io", names: ["Champions League Women"], turkey: false }
];

export async function GET() {
  const key = process.env.SPORTS_API_KEY;
  if (!key) return NextResponse.json({ error: "API anahtarı bulunamadı." }, { status: 500 });

  const results = await Promise.all(competitions.flatMap(group =>
    group.names.map(async name => {
      try {
        const response = await fetch(
          `${group.url}/leagues?search=${encodeURIComponent(name)}`,
          { headers: { "x-apisports-key": key }, cache: "no-store" }
        );
        const data = await response.json();
        const all = data.response || [];

        const matches = all.filter((item: any) => {
          if (!group.turkey) return true;
          const country = String(item.country?.name ?? item.country ?? "").toLowerCase();
          return country === "turkey" || country === "türkiye";
        }).map((item: any) => ({
          id: item.league?.id ?? item.id,
          name: item.league?.name ?? item.name,
          country: item.country?.name ?? item.country,
          seasons: item.seasons
        }));

        return {
          sport: group.sport,
          searched: name,
          filter: group.turkey ? "Yalnızca Türkiye" : "Uluslararası",
          matches,
          errors: data.errors
        };
      } catch {
        return { sport: group.sport, searched: name, matches: [], errors: ["Bağlantı hatası"] };
      }
    })
  ));

  return NextResponse.json({ results });
}
