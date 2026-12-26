
export const dynamic = "force-dynamic";

export async function GET() {
  const matches = [
    {
      id: "ztk-fener-erzincan",
      home: "FENERBAHÇE",
      away: "ERZİNCAN FUTBOL YATIRIMLARI",
      competition: "Ziraat Türkiye Kupası",
      date: "2026-12-22T00:00:00+03:00",
      time: "20:30",
      homeScore: 6,
      awayScore: 1,
      source: "TFF"
    },
    {
      id: "supercup-trabzon-fener",
      home: "TRABZONSPOR",
      away: "FENERBAHÇE",
      competition: "Turkcell Süper Kupa",
      date: "2027-01-05T00:00:00+03:00",
      time: "20:30",
      homeScore: null,
      awayScore: null,
      source: "TFF"
    },
    {
      id: "ucl-fener-roma",
      home: "FENERBAHÇE",
      away: "ROMA",
      competition: "UEFA Şampiyonlar Ligi",
      date: "2026-09-10T00:00:00+03:00",
      time: null,
      homeScore: 1,
      awayScore: 1,
      source: "UEFA"
    },
    {
      id: "ucl-astonvilla-fener",
      home: "ASTON VILLA",
      away: "FENERBAHÇE",
      competition: "UEFA Şampiyonlar Ligi",
      date: "2026-10-14T00:00:00+03:00",
      time: null,
      homeScore: 6,
      awayScore: 0,
      source: "UEFA"
    },
    {
      id: "ucl-fener-slavia",
      home: "FENERBAHÇE",
      away: "SLAVIA PRAG",
      competition: "UEFA Şampiyonlar Ligi",
      date: "2026-10-20T00:00:00+03:00",
      time: null,
      homeScore: 2,
      awayScore: 2,
      source: "UEFA"
    },
    {
      id: "ucl-fener-liverpool",
      home: "FENERBAHÇE",
      away: "LIVERPOOL",
      competition: "UEFA Şampiyonlar Ligi",
      date: "2026-11-04T00:00:00+03:00",
      time: null,
      homeScore: 3,
      awayScore: 2,
      source: "UEFA"
    },
    {
      id: "ucl-shakhtar-fener",
      home: "SHAKHTAR DONETSK",
      away: "FENERBAHÇE",
      competition: "UEFA Şampiyonlar Ligi",
      date: "2026-11-25T00:00:00+03:00",
      time: null,
      homeScore: 0,
      awayScore: 1,
      source: "UEFA"
    },
    {
      id: "ucl-lask-fener",
      home: "LASK",
      away: "FENERBAHÇE",
      competition: "UEFA Şampiyonlar Ligi",
      date: "2026-12-09T00:00:00+03:00",
      time: null,
      homeScore: 2,
      awayScore: 2,
      source: "UEFA"
    },
    {
      id: "ucl-fener-villarreal",
      home: "FENERBAHÇE",
      away: "VILLARREAL",
      competition: "UEFA Şampiyonlar Ligi",
      date: "2027-01-20T00:00:00+03:00",
      time: null,
      homeScore: null,
      awayScore: null,
      source: "UEFA"
    },
    {
      id: "ucl-atletico-fener",
      home: "ATLÉTICO MADRID",
      away: "FENERBAHÇE",
      competition: "UEFA Şampiyonlar Ligi",
      date: "2027-01-27T00:00:00+03:00",
      time: null,
      homeScore: null,
      awayScore: null,
      source: "UEFA"
    }
  ];

  return Response.json({
    success: true,
    source: "TFF ve UEFA",
    matches
  });
}
