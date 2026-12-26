
export const dynamic = "force-dynamic";

const BASE =
  "https://raw.githubusercontent.com/oladeeayo/open-matchday/master/data/UEFA_1_champions-league";

type CSVRow = Record<string, string>;

const domesticMatches = [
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
  }
];

const fallbackUEFAMatches = [
  {
    id: "ucl-fener-roma",
    home: "FENERBAHÇE",
    away: "ROMA",
    competition: "UEFA Şampiyonlar Ligi",
    date: "2026-09-10T00:00:00+03:00",
    time: null,
    homeScore: 1,
    awayScore: 1,
    source: "Yedek kayıt"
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
    source: "Yedek kayıt"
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
    source: "Yedek kayıt"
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
    source: "Yedek kayıt"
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
    source: "Yedek kayıt"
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
    source: "Yedek kayıt"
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
    source: "Yedek kayıt"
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
    source: "Yedek kayıt"
  }
];

function parseCSV(text: string): CSVRow[] {
  const lines = text.replace(/^\uFEFF/, "").trim().split(/\r?\n/);

  if (lines.length < 2) return [];

  const parseLine = (line: string) => {
    const values: string[] = [];
    let current = "";
    let quoted = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (char === '"') {
        if (quoted && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          quoted = !quoted;
        }
      } else if (char === "," && !quoted) {
        values.push(current);
        current = "";
      } else {
        current += char;
      }
    }

    values.push(current);
    return values;
  };

  const headers = parseLine(lines[0]).map(header =>
    header.trim().toLowerCase()
  );

  return lines.slice(1).filter(Boolean).map(line => {
    const values = parseLine(line);

    return Object.fromEntries(
      headers.map((header, index) => [
        header,
        (values[index] || "").trim()
      ])
    );
  });
}

function normalize(value: string) {
  return (value || "")
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i")
    .replace(/\s+/g, " ")
    .trim();
}

function isFenerbahce(name: string) {
  return normalize(name).includes("fenerbahce");
}

function formatDate(date: string, time: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return null;
  }

  const [year, month, day] = date.split("-").map(Number);
  const [hours, minutes] = (time || "00:00")
    .split(":")
    .map(Number);

  if (
    !Number.isFinite(hours) ||
    !Number.isFinite(minutes)
  ) {
    return `${date}T00:00:00+03:00`;
  }

  // Kaynak saati UTC+1 kabul edilir.
  // Türkiye saati için 2 saat eklenir.
  const totalMinutes = hours * 60 + minutes + 120;

  const finalHours = Math.floor(totalMinutes / 60);
  const finalMinutes = totalMinutes % 60;

  const dateObject = new Date(
    Date.UTC(year, month - 1, day, finalHours, finalMinutes)
  );

  const finalDate = [
    dateObject.getUTCFullYear(),
    String(dateObject.getUTCMonth() + 1).padStart(2, "0"),
    String(dateObject.getUTCDate()).padStart(2, "0")
  ].join("-");

  const finalTime = [
    String(dateObject.getUTCHours()).padStart(2, "0"),
    String(dateObject.getUTCMinutes()).padStart(2, "0")
  ].join(":");

  return `${finalDate}T${finalTime}:00+03:00`;
}

function makeUEFAMatch(
  match: CSVRow,
  finished: boolean
) {
  const date = match.date || "";
  const time = match.time || "";
  const home = match.home || "";
  const away = match.away || "";

  if (!date || !home || !away) return null;

  const key = `${date}-${normalize(home)}-${normalize(away)}`;

  const homeScore =
    finished && match.ft_home !== "" &&
    match.ft_home !== undefined
      ? Number(match.ft_home)
      : null;

  const awayScore =
    finished && match.ft_away !== "" &&
    match.ft_away !== undefined
      ? Number(match.ft_away)
      : null;

  return {
    id: `uefa-${key.replace(/[^a-z0-9]+/g, "-")}`,
    home: home.toLocaleUpperCase("tr-TR"),
    away: away.toLocaleUpperCase("tr-TR"),
    competition: "UEFA Şampiyonlar Ligi",
    date: formatDate(date, time),
    time: null,
    homeScore: Number.isFinite(homeScore) ? homeScore : null,
    awayScore: Number.isFinite(awayScore) ? awayScore : null,
    source: "Open Matchday"
  };
}

async function getUEFAMatches() {
  const [resultsResponse, fixturesResponse] = await Promise.all([
    fetch(`${BASE}/results_2627.csv`, {
      cache: "no-store",
      signal: AbortSignal.timeout(15000)
    }),
    fetch(`${BASE}/fixtures_2627.csv`, {
      cache: "no-store",
      signal: AbortSignal.timeout(15000)
    })
  ]);

  if (!resultsResponse.ok || !fixturesResponse.ok) {
    throw new Error("UEFA veri dosyaları indirilemedi.");
  }

  const [resultsText, fixturesText] = await Promise.all([
    resultsResponse.text(),
    fixturesResponse.text()
  ]);

  const results = parseCSV(resultsText);
  const fixtures = parseCSV(fixturesText);

  if (!results.length || !fixtures.length) {
    throw new Error("UEFA veri dosyaları boş geldi.");
  }

  const matches = new Map<string, any>();

  // Önce oynanmış maçları ekle.
  for (const row of results) {
    if (
      !isFenerbahce(row.home || "") &&
      !isFenerbahce(row.away || "")
    ) {
      continue;
    }

    const match = makeUEFAMatch(row, true);

    if (match) {
      matches.set(match.id, match);
    }
  }

  // Sonra gelecek maçları ekle.
  // Aynı maç varsa oynanmış maçın skoru korunur.
  for (const row of fixtures) {
    if (
      !isFenerbahce(row.home || "") &&
      !isFenerbahce(row.away || "")
    ) {
      continue;
    }

    const match = makeUEFAMatch(row, false);

    if (match && !matches.has(match.id)) {
      matches.set(match.id, match);
    }
  }

  if (matches.size === 0) {
    throw new Error("Kaynakta Fenerbahçe maçı bulunamadı.");
  }

  return [...matches.values()].sort((a, b) =>
    (a.date || "").localeCompare(b.date || "")
  );
}

export async function GET() {
  try {
    const uefaMatches = await getUEFAMatches();

    const matches = [
      ...domesticMatches,
      ...uefaMatches
    ].sort((a, b) =>
      (a.date || "").localeCompare(b.date || "")
    );

    return Response.json({
      success: true,
      source: "Open Matchday ve TFF",
      season: "2026-2027",
      automatic: true,
      total: matches.length,
      matches
    });

  } catch (error) {
    console.error("UEFA fikstür hatası:", error);

    const matches = [
      ...domesticMatches,
      ...fallbackUEFAMatches
    ].sort((a, b) =>
      (a.date || "").localeCompare(b.date || "")
    );

    return Response.json({
      success: true,
      source: "Yedek kayıtlar",
      automatic: false,
      warning: "UEFA kaynağına ulaşılamadı. Yedek kayıtlar gösteriliyor.",
      total: matches.length,
      matches
    });
  }
}
