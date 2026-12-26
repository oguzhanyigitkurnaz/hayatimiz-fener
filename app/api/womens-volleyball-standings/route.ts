
import { NextResponse } from "next/server";
import * as cheerio from "cheerio";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const TVF_URL = "https://tvf.org.tr/lig/sultanlar-ligi";

type Standing = {
  position: number;
  team: string;
  played: number;
  won: number;
  lost: number;
  points: number;
  setsFor: number;
  setsAgainst: number;
  setDifference: number;
  pointsFor: number;
  pointsAgainst: number;
  pointRatio: number;
};

function cleanText(value: string) {
  return value.replace(/\s+/g, " ").replace(/\u00a0/g, " ").trim();
}

function parseNumber(value: string): number {
  const normalized = cleanText(value).replace(",", ".");
  const result = Number(normalized);
  return Number.isFinite(result) ? result : 0;
}

function parseStandings(html: string): Standing[] {
  const $ = cheerio.load(html);
  const standings: Standing[] = [];

  $("tr").each((_, element) => {
    const cells = $(element)
      .find("td")
      .map((_, cell) => cleanText($(cell).text()))
      .get();

    if (cells.length < 12) return;

    const position = parseNumber(cells[0] ?? "");
    const team = cells[1] ?? "";

    if (
      !Number.isInteger(position) ||
      position < 1 ||
      !team ||
      !/^\d+$/.test(cells[2] ?? "")
    ) {
      return;
    }

    standings.push({
      position,
      team,
      played: parseNumber(cells[2] ?? ""),
      won: parseNumber(cells[3] ?? ""),
      lost: parseNumber(cells[4] ?? ""),
      points: parseNumber(cells[5] ?? ""),
      setsFor: parseNumber(cells[6] ?? ""),
      setsAgainst: parseNumber(cells[7] ?? ""),
      setDifference:
        parseNumber(cells[6] ?? "") - parseNumber(cells[7] ?? ""),
      pointsFor: parseNumber(cells[9] ?? ""),
      pointsAgainst: parseNumber(cells[10] ?? ""),
      pointRatio: parseNumber(cells[11] ?? ""),
    });
  });

  const unique = new Map<number, Standing>();

  for (const team of standings) {
    unique.set(team.position, team);
  }

  return [...unique.values()].sort(
    (a, b) => a.position - b.position
  );
}

export async function GET() {
  try {
    const response = await fetch(TVF_URL, {
      cache: "no-store",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "tr-TR,tr;q=0.9",
      },
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      throw new Error(`TVF HTTP hatası: ${response.status}`);
    }

    const html = await response.text();
    const standings = parseStandings(html);

    if (standings.length !== 14) {
      throw new Error(
        `Puan tablosu tam okunamadı. Bulunan takım: ${standings.length}`
      );
    }

    return NextResponse.json({
      success: true,
      source: "TVF resmî sitesi",
      league: "Vodafone Sultanlar Ligi",
      season: "2026-2027",
      total: standings.length,
      standings,
      lastUpdated: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Bilinmeyen hata",
      },
      { status: 500 }
    );
  }
}
