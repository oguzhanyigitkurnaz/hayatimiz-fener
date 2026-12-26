
import { NextResponse } from 'next/server';
import * as cheerio from 'cheerio';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const url =
      'https://www-old.prod.cev.eu/Competition-Area/CompetitionStandings.aspx?CID=13331&ID=1948&PID=3535';

    const response = await fetch(url, {
      cache: 'no-store',
      headers: {
        'User-Agent': 'Mozilla/5.0',
        'Accept-Language': 'en-US,en;q=0.9'
      }
    });

    if (!response.ok) {
      throw new Error(`CEV bağlantı hatası: ${response.status}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    const tables: string[][][] = [];

    $('table').each((_, table) => {
      const rows: string[][] = [];

      $(table).find('tr').each((_, tr) => {
        const cells = $(tr)
          .find('th, td')
          .map((_, cell) => $(cell).text().replace(/\s+/g, ' ').trim())
          .get()
          .filter(Boolean);

        if (cells.length > 0) rows.push(cells);
      });

      if (rows.length > 0) tables.push(rows);
    });

    const text = $('body').text().replace(/\s+/g, ' ').trim();

    return NextResponse.json({
      success: true,
      status: response.status,
      tableCount: tables.length,
      tables: tables.map((rows, index) => ({
        index,
        rowCount: rows.length,
        sample: rows.slice(0, 6)
      })),
      fenerbahceFound: text.toLowerCase().includes('fenerbahçe'),
      fenerbahceContext: (() => {
        const i = text.toLowerCase().indexOf('fenerbahçe');
        return i >= 0 ? text.slice(Math.max(0, i - 150), i + 500) : null;
      })()
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Bilinmeyen hata'
    }, { status: 500 });
  }
}
