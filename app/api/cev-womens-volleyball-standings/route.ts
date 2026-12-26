
import { NextResponse } from "next/server";
import * as cheerio from "cheerio";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const CEV_URL =
  "https://www-old.cev.eu/Competition-Area/CompetitionStandings.aspx?CID=13332&ID=1948&PID=3535";

const teams = [
  "Numia Vero Volley MILANO",
  "Fenerbahçe Medicana ISTANBUL",
  "Vasas Óbuda BUDAPEST",
  "LEVALLOIS PARIS Saint Cloud",
];

function number(value: string) {
  return parseInt(value.replace(/[^\d-]/g, ""), 10) || 0;
}

export async function GET() {
  try {
    const response = await fetch(CEV_URL, {
      cache: "no-store",
      headers: {
        "User-Agent": "Mozilla/5.0",
        "Accept-Language": "en-US,en;q=0.9",
      },
    });

    if (!response.ok) {
      throw new Error(`CEV yanıt vermedi: ${response.status}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    let standings: any[] = [];

    $("table").each((_, table) => {
      const tableText = $(table).text();

      if (
        !tableText.includes("Fenerbahçe Medicana") ||
        !tableText.includes("Numia Vero Volley")
      ) {
        return;
      }

      const rows: any[] = [];

      $(table)
        .find("tr")
        .each((_, row) => {
          const cells = $(row)
            .find("td")
            .map((_, cell) => $(cell).text().trim())
            .get();

          if (cells.length < 14) return;

          const team = cells[1];

          if (!teams.some((name) => team.includes(name))) return;

          rows.push({
            position: number(cells[0]),
            team,
            played: number(cells[2]),
            won: number(cells[3]),
            lost: number(cells[4]),
            points: number(cells[11]),
            setsFor: number(cells[12]),
            setsAgainst: number(cells[13]),
            setDifference:
              number(cells[12]) - number(cells[13]),
          });
        });

      if (rows.length === 4) {
        standings = rows;
      }
    });

    if (standings.length !== 4) {
      throw new Error(
        "CEV C Grubu puan tablosu bulunamadı veya eksik."
      );
    }

    return NextResponse.json({
      success: true,
      source: "CEV resmi puan tablosu",
      group: "C Grubu",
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
