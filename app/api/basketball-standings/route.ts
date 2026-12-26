import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const response = await fetch(
      'https://www.beinsports.com.tr/lig/basketbol-super-ligi/puan-durumu',
      {
        cache: 'no-store',
        headers: {
          'User-Agent': 'Mozilla/5.0',
          'Accept-Language': 'tr-TR,tr;q=0.9',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`beIN bağlantı hatası: ${response.status}`);
    }

    const html = await response.text();

    const match = html.match(
      /<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/
    );

    if (!match) {
      throw new Error('Puan tablosu verisi bulunamadı.');
    }

    const json = JSON.parse(match[1]);
    const rows = json?.props?.pageProps?.data?.general;

    if (!Array.isArray(rows) || rows.length === 0) {
      throw new Error('Genel puan tablosu okunamadı.');
    }

    const standings = rows
      .map((item: any) => ({
        position: Number(item.position ?? 0),
        team: item.team?.name ?? 'Bilinmeyen takım',
        played: Number(item.played ?? 0),
        won: Number(item.won ?? 0),
        draw: Number(item.draw ?? 0),
        lost: Number(item.lost ?? 0),
        goalsFor: Number(item.goals_scored ?? 0),
        goalsAgainst: Number(item.goals_against ?? 0),
        goalDifference: Number(item.goals_average ?? 0),
        points: Number(item.point ?? 0),
      }))
      .sort((a: any, b: any) => a.position - b.position);

    return NextResponse.json({
      success: true,
      source: 'beIN SPORTS',
      league: 'Türkiye Sigorta Basketbol Süper Ligi',
      season: '2026-2027',
      total: standings.length,
      standings,
      lastUpdated: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: String(error),
      },
      { status: 500 }
    );
  }
}