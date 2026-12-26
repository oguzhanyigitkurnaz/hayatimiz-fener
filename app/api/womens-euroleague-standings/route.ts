
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const API_URL =
  'https://fast.fanatik.com.tr/api/v1/basketball/leagues/sr:competition:1167/seasons/latest/standings/detailed';

export async function GET() {
  try {
    const response = await fetch(API_URL, {
      cache: 'no-store',
      headers: {
        Authorization:
          'Basic ' +
          Buffer.from('frontend:x@FJ2U7g!T4n').toString('base64'),
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        { success: false, error: `Fanatik API hatası: ${response.status}` },
        { status: 502 },
      );
    }

    const result = await response.json();
    const sourceGroups = result?.data?.standings?.[0]?.groups || [];

    const groups = sourceGroups
      .filter((group: any) =>
        group.stage?.order === 3 &&
        /Main Round.*Grup [EF]/i.test(group.name || ''),
      )
      .map((group: any) => ({
        name: group.name,
        standings: (group.standings || []).map((item: any) => ({
          position: Number(item.rank) || 0,
          team:
            item.competitor?.name === 'Fenerbahçe SK'
              ? 'Fenerbahçe Tarfin'
              : item.competitor?.displayName ||
                item.competitor?.name ||
                'Bilinmeyen takım',
          played: Number(item.played) || 0,
          won: Number(item.win) || 0,
          lost: Number(item.loss) || 0,
          pointsFor: Number(item.pointsFor) || 0,
          pointsAgainst: Number(item.pointsAgainst) || 0,
          pointDifference: Number(item.goalsDiff) ||
            (Number(item.pointsFor || 0) - Number(item.pointsAgainst || 0)),
          points: Number(item.points) || 0,
          winPercentage: Number(item.winPercentage) || 0,
        })),
      }));

    if (groups.length !== 2) {
      return NextResponse.json({
        success: false,
        error: 'Güncel E ve F grupları bulunamadı.',
        foundGroups: groups.length,
      });
    }

    return NextResponse.json({
      success: true,
      source: 'Fanatik / Sportradar',
      season: '2026-2027',
      totalGroups: groups.length,
      groups,
      lastUpdated: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Bilinmeyen hata',
      },
      { status: 500 },
    );
  }
}
