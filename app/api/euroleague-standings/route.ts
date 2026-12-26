
import { NextResponse } from 'next/server';
import * as cheerio from 'cheerio';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

function numberValue(value: string) {
  return Number(value.replace(/,/g, '').replace(/[^\d.-]/g, '')) || 0;
}

export async function GET() {
  try {
    const response = await fetch(
      'https://www.euroleaguebasketball.com/en/standings/euroleague',
      {
        cache: 'no-store',
        headers: {
          'User-Agent': 'Mozilla/5.0',
          'Accept-Language': 'en-US,en;q=0.9'
        }
      }
    );

    if (!response.ok) {
      throw new Error(`EuroLeague bağlantı hatası: ${response.status}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    const standings: any[] = [];

    $('table').first().find('tr').each((_, row) => {
      const cells = $(row)
        .find('th, td')
        .map((_, cell) => $(cell).text().trim())
        .get();

      if (cells.length < 13) return;

      const positionMatch = cells[0].match(/^\s*(\d+)/);
      if (!positionMatch) return;

      const position = Number(positionMatch[1]);

      if (position < 1 || position > 20) return;

      const team = cells[1].replace(/^[A-Z]{3}/, '').trim();

      standings.push({
        position,
        team: team.replace(
          'Fenerbahce Tarfin Istanbul',
          'Fenerbahçe Tarfin İstanbul'
        ),
        played: numberValue(cells[2]),
        won: numberValue(cells[3]),
        lost: numberValue(cells[4]),
        winPercentage: cells[5],
        pointsFor: numberValue(cells[6]),
        pointsAgainst: numberValue(cells[7]),
        pointDifference: numberValue(cells[8]),
        homeRecord: cells[9],
        awayRecord: cells[10],
        overtimeRecord: cells[11],
        lastTen: cells[12]
      });
    });

    standings.sort((a, b) => a.position - b.position);

    if (standings.length !== 20) {
      throw new Error(
        `Puan tablosu eksik: ${standings.length}/20 takım bulundu.`
      );
    }

    return NextResponse.json({
      success: true,
      source: 'EuroLeague resmî sitesi',
      league: 'EuroLeague',
      season: '2026-2027',
      total: standings.length,
      standings,
      lastUpdated: new Date().toISOString()
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: String(error)
    }, { status: 500 });
  }
}
