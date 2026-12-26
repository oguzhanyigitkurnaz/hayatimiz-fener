
import { NextResponse } from "next/server";
import * as cheerio from "cheerio";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const URL = "https://www.tff.org/Default.aspx?pageID=198";

type Standing = {
  position: number;
  team: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
};

export async function GET() {
  try {
    const response = await fetch(URL, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });

    if (!response.ok) {
      throw new Error(`TFF bağlantı hatası: ${response.status}`);
    }

    const buffer = await response.arrayBuffer();
    const html = new TextDecoder("windows-1254").decode(buffer);
    const $ = cheerio.load(html);

    const candidates: Standing[][] = [];

    $("table").each((_, table) => {
      const rows: Standing[] = [];

      $(table)
        .find("tr")
        .each((_, row) => {
          const cells = $(row)
            .children("td, th")
            .map((_, cell) =>
              $(cell).text().replace(/\s+/g, " ").trim()
            )
            .get();

          if (cells.length !== 9) return;

          const teamMatch = cells[0].match(/^(\d+)\.\s*(.+)$/);
          if (!teamMatch) return;

          const numbers = cells.slice(1).map(Number);

          if (
            numbers.length !== 8 ||
            numbers.some((number) => !Number.isFinite(number))
          ) {
            return;
          }

          rows.push({
            position: Number(teamMatch[1]),
            team: teamMatch[2].trim(),
            played: numbers[0],
            won: numbers[1],
            drawn: numbers[2],
            lost: numbers[3],
            goalsFor: numbers[4],
            goalsAgainst: numbers[5],
            goalDifference: numbers[6],
            points: numbers[7],
          });
        });

      if (
        rows.length === 18 &&
        rows.some((row) => /FENERBAHÇE/i.test(row.team))
      ) {
        candidates.push(rows);
      }
    });

    if (candidates.length === 0) {
      return NextResponse.json({
        success: false,
        error: "TFF puan tablosu okunamadı.",
      });
    }

    const standings = candidates[0].sort(
      (a, b) => a.position - b.position
    );

    return NextResponse.json({
      success: true,
      source: "TFF resmî puan cetveli",
      season: "2026-2027",
      total: standings.length,
      standings,
      lastUpdated: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Bilinmeyen hata",
    });
  }
}
