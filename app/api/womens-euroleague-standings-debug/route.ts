
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const response = await fetch(
      'https://fast.fanatik.com.tr/api/v1/basketball/leagues/sr:competition:1167/seasons/latest/standings/detailed',
      {
        cache: 'no-store',
        headers: {
          Authorization:
            'Basic ' +
            Buffer.from('frontend:x@FJ2U7g!T4n').toString('base64'),
        },
      },
    );

    const result = await response.json();
    const groups = result?.data?.standings?.[0]?.groups || [];

    const selected = groups.filter((group: any) =>
      /Main Round.*Grup [EF]/i.test(
        `${group.name || ''} ${group.stage?.name || ''} ${group.stage?.phase || ''}`,
      ),
    );

    return NextResponse.json({
      totalGroups: groups.length,
      selectedGroups: selected.map((group: any) => ({
        name: group.name,
        stage: group.stage,
        firstRow: group.standings?.[0],
        firstRowKeys: Object.keys(group.standings?.[0] || {}),
      })),
    });
  } catch (error) {
    return NextResponse.json({ error: String(error) });
  }
}
