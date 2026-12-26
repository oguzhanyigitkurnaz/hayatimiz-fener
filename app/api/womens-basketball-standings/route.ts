
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const url =
      'https://fast.fanatik.com.tr/api/v1/basketball/leagues/sr:competition:1532/seasons/latest/standings/detailed';

    const response = await fetch(url, {
      cache: 'no-store',
      headers: {
        Authorization:
          'Basic ' +
          Buffer.from('frontend:x@FJ2U7g!T4n').toString('base64'),
      },
    });

    if (!response.ok) {
      throw new Error(`Fanatik API: ${response.status}`);
    }

    const result = await response.json();

    const group = result?.data?.standings?.[0]?.groups?.[0];

    if (!group || !Array.isArray(group.standings)) {
      throw new Error('Puan tablosu bulunamadı.');
    }

    const standings = group.standings.map((item: any) => ({
      position: item.rank,
      team: item.competitor?.name || 'Bilinmeyen takım',
      played: item.played,
      won: item.win,
      lost: item.loss,
      pointsFor: item.pointsFor,
      pointsAgainst: item.pointsAgainst,
      pointDifference: item.pointsFor - item.pointsAgainst,
      points: item.points,
      winPercentage: item.winPercentage,
    }));

    return NextResponse.json({
      success: true,
      source: 'Fanatik / Sportradar',
      season: '2026-2027',
      total: standings.length,
      standings,
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: String(error),
    }, { status: 500 });
  }
}
