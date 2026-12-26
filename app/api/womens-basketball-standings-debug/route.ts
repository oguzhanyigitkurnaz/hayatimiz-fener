import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const url = 'https://fast.fanatik.com.tr/api/v1/basketball/leagues/sr:competition:1532/seasons/latest/standings/detailed';

    const response = await fetch(url, {
      headers: {
        Authorization: 'Basic ' + Buffer.from('frontend:x@FJ2U7g!T4n').toString('base64'),
      },
      cache: 'no-store',
    });

    const data = await response.json();

    return NextResponse.json({
      status: response.status,
      keys: Object.keys(data),
      sample: JSON.stringify(data).slice(0, 2500),
    });
  } catch (error) {
    return NextResponse.json({ error: String(error) });
  }
}