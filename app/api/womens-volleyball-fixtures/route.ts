
import { NextResponse } from "next/server";
import * as cheerio from "cheerio";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type MatchData = {
  id: string;
  date: string;
  time: string;
  home: string;
  away: string;
  competition: string;
  homeScore: number | null;
  awayScore: number | null;
  venue?: string;
  sport: string;
  source: string;
};

type CEVApiData = {
  Date?: string;
  MatchStartDateTime?: string;
  StadiumInformation?: string;
  HomeTeam?: {
    Name?: string;
    Score?: number;
  };
  AwayTeam?: {
    Name?: string;
    Score?: number;
  };
  HasGameStarted?: boolean;
  HasGameFinished?: boolean;
  MatchId?: string;
  MatchNumber?: string;
};

const FB = "Fenerbahçe Medicana";
const LEAGUE = "Vodafone Sultanlar Ligi";
const CUP = "AXA Sigorta Kupa Voley";
const CEV = "CEV Kadınlar Şampiyonlar Ligi";

const TVF_URL =
  "https://tvf.org.tr/lig/sultanlar-ligi?sekme=fikstur";

const CEV_API =
  "https://umbraco.cev.eu/umbraco/api/matchcentreapi/getlivescorehero";

const cevMatches = [
  { nodeId: "263663", date: "2027-01-12" },
  { nodeId: "263096", date: "2026-12-17" },
  { nodeId: "262995", date: "2026-12-03" },
  { nodeId: "262989", date: "2026-11-24" },
];

const fallbackMatches: MatchData[] = [
  {
    id: "cev-w-2026-11-24-vasas",
    date: "2026-11-24T19:00:00+03:00",
    time: "19:00",
    home: FB,
    away: "Vasas Óbuda",
    competition: CEV,
    homeScore: 3,
    awayScore: 0,
    sport: "KADIN VOLEYBOL",
    source: "CEV yedek kayıt",
  },
  {
    id: "cev-w-2026-12-03-levallois",
    date: "2026-12-03T20:00:00+03:00",
    time: "20:00",
    home: "Levallois Paris Saint Cloud",
    away: FB,
    competition: CEV,
    homeScore: 0,
    awayScore: 3,
    sport: "KADIN VOLEYBOL",
    source: "CEV yedek kayıt",
  },
  {
    id: "cev-w-2026-12-17-vero",
    date: "2026-12-17T20:30:00+03:00",
    time: "20:30",
    home: "Numia Vero Volley Milano",
    away: FB,
    competition: CEV,
    homeScore: 3,
    awayScore: 0,
    sport: "KADIN VOLEYBOL",
    source: "CEV yedek kayıt",
  },
  {
    id: "cev-w-2027-01-12-levallois",
    date: "2027-01-12T19:00:00+03:00",
    time: "19:00",
    home: FB,
    away: "Levallois Paris Saint Cloud",
    competition: CEV,
    homeScore: null,
    awayScore: null,
    sport: "KADIN VOLEYBOL",
    source: "CEV yedek kayıt",
  },
  {
    id: "cev-w-2027-01-26-vasas",
    date: "2027-01-26T21:00:00+03:00",
    time: "21:00",
    home: "Vasas Óbuda",
    away: FB,
    competition: CEV,
    homeScore: null,
    awayScore: null,
    sport: "KADIN VOLEYBOL",
    source: "CEV kayıt",
  },
  {
    id: "cev-w-2027-02-03-vero",
    date: "2027-02-03T19:00:00+03:00",
    time: "19:00",
    home: FB,
    away: "Numia Vero Volley Milano",
    competition: CEV,
    homeScore: null,
    awayScore: null,
    sport: "KADIN VOLEYBOL",
    source: "CEV kayıt",
  },
  {
    id: "cup-w-2026-11-18-thy",
    date: "2026-11-18T16:30:00+03:00",
    time: "16:30",
    home: FB,
    away: "Türk Hava Yolları",
    competition: CUP,
    homeScore: 3,
    awayScore: 0,
    sport: "KADIN VOLEYBOL",
    source: "TVF",
  },
];

function cleanText(value: string) {
  return value
    .replace(/\s+/g, " ")
    .replace(/\u00a0/g, " ")
    .trim();
}

function normalize(value: string) {
  return cleanText(value)
    .toLocaleUpperCase("tr-TR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function isFenerbahce(value: string) {
  return normalize(value).includes("FENERBAHCE");
}

function createId(date: string, home: string, away: string) {
  const slug = (value: string) =>
    normalize(value)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  return `wv-${date.slice(0, 10)}-${slug(home)}-${slug(away)}`;
}

function parseTVFDate(value: string) {
  const match = value.match(/(\d{2})\.(\d{2})\.(\d{4})/);

  if (!match) return null;

  const [, day, month, year] = match;
  return `${year}-${month}-${day}`;
}

function parseTVFFixtures(html: string): MatchData[] {
  const $ = cheerio.load(html);
  const result: MatchData[] = [];

  $("tr").each((_, element) => {
    const cells = $(element)
      .find("td")
      .map((_, cell) => cleanText($(cell).text()))
      .get();

    if (cells.length < 8) return;

    const date = parseTVFDate(cells[0] ?? "");
    if (!date) return;

    const timeMatch = (cells[1] ?? "").match(/\b\d{1,2}:\d{2}\b/);
    const time = timeMatch?.[0] ?? "SAAT BİLGİSİ YOK";

    const homeIndex = cells.findIndex((cell) => isFenerbahce(cell));

    if (homeIndex < 0) return;

    const isHome = homeIndex === 4;
    const isAway = homeIndex === 7;

    if (!isHome && !isAway) return;

    const home = isHome ? cells[homeIndex] : cells[homeIndex - 3];
    const away = isAway ? cells[homeIndex] : cells[homeIndex + 3];

    if (!home || !away) return;

    const homeScoreText = isHome
      ? cells[homeIndex + 1]
      : cells[homeIndex - 2];

    const awayScoreText = isHome
      ? cells[homeIndex + 2]
      : cells[homeIndex - 1];

    const homeScore = /^\d+$/.test(homeScoreText ?? "")
      ? Number(homeScoreText)
      : null;

    const awayScore = /^\d+$/.test(awayScoreText ?? "")
      ? Number(awayScoreText)
      : null;

    const venue = cells[3] || undefined;

    const dateTime =
      time === "SAAT BİLGİSİ YOK"
        ? `${date}T00:00:00+03:00`
        : `${date}T${time}:00+03:00`;

    result.push({
      id: createId(date, home, away),
      date: dateTime,
      time,
      home: isFenerbahce(home) ? FB : home,
      away: isFenerbahce(away) ? FB : away,
      competition: LEAGUE,
      homeScore,
      awayScore,
      venue,
      sport: "KADIN VOLEYBOL",
      source: "TVF",
    });
  });

  const unique = new Map<string, MatchData>();

  for (const match of result) {
    unique.set(match.id, match);
  }

  return [...unique.values()];
}

async function getTVFMatches(): Promise<MatchData[]> {
  const response = await fetch(TVF_URL, {
    cache: "no-store",
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36",
      Accept:
        "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "tr-TR,tr;q=0.9",
    },
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error(`TVF HTTP hatası: ${response.status}`);
  }

  const html = await response.text();
  const matches = parseTVFFixtures(html);

  if (matches.length === 0) {
    throw new Error("TVF sayfasından Fenerbahçe maçları okunamadı.");
  }

  return matches;
}

function parseCEVDate(data: CEVApiData) {
  if (data.MatchStartDateTime) {
    const value = data.MatchStartDateTime;

    if (!/[zZ]|[+-]\d{2}:\d{2}$/.test(value)) {
      return `${value}+03:00`;
    }

    return value;
  }

  if (data.Date) {
    const match = data.Date.match(
      /(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}):(\d{2})/
    );

    if (match) {
      const [, day, month, year, hour, minute] = match;
      return `${year}-${month}-${day}T${hour}:${minute}:00+03:00`;
    }
  }

  return null;
}

async function getSingleCEVMatch(
  nodeId: string,
  fallbackDate: string
): Promise<MatchData> {
  const url = `${CEV_API}?nodeId=${nodeId}&culture=en-US`;

  const response = await fetch(url, {
    cache: "no-store",
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36",
      Accept: "application/json, text/plain, */*",
    },
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error(`CEV HTTP hatası: ${response.status}`);
  }

  const data = (await response.json()) as CEVApiData;

  const homeName = data.HomeTeam?.Name;
  const awayName = data.AwayTeam?.Name;

  if (!homeName || !awayName) {
    throw new Error("CEV maç takım bilgileri bulunamadı.");
  }

  const date = parseCEVDate(data);

  if (!date) {
    throw new Error("CEV maç tarihi okunamadı.");
  }

  const home = isFenerbahce(homeName) ? FB : homeName;
  const away = isFenerbahce(awayName) ? FB : awayName;

  const hasStarted =
    data.HasGameStarted === true || data.HasGameFinished === true;

  const timeMatch = date.match(/T(\d{2}:\d{2})/);
  const time = timeMatch?.[1] ?? "SAAT BİLGİSİ YOK";

  return {
    id: `cev-w-${fallbackDate}-${nodeId}`,
    date,
    time,
    home,
    away,
    competition: CEV,
    homeScore: hasStarted ? data.HomeTeam?.Score ?? null : null,
    awayScore: hasStarted ? data.AwayTeam?.Score ?? null : null,
    venue: data.StadiumInformation || undefined,
    sport: "KADIN VOLEYBOL",
    source: "CEV canlı API",
  };
}

async function getCEVMatches(): Promise<{
  matches: MatchData[];
  connected: boolean;
  errors: string[];
}> {
  const results = await Promise.all(
    cevMatches.map(async (item) => {
      try {
        return await getSingleCEVMatch(item.nodeId, item.date);
      } catch (error) {
        const fallback = fallbackMatches.find(
          (match) =>
            match.competition === CEV &&
            match.date.startsWith(item.date)
        );

        if (fallback) return fallback;

        throw error;
      }
    })
  );

  const missingFutureMatches = fallbackMatches.filter(
    (match) =>
      match.competition === CEV &&
      (match.date.startsWith("2027-01-26") ||
        match.date.startsWith("2027-02-03"))
  );

  const matches = [...results, ...missingFutureMatches];

  const connected = results.some(
    (match) => match.source === "CEV canlı API"
  );

  return {
    matches,
    connected,
    errors: results
      .filter((match) => match.source !== "CEV canlı API")
      .map((match) => `${match.date.slice(0, 10)}: yedek kayıt kullanıldı`),
  };
}

export async function GET() {
  let leagueMatches: MatchData[] = [];
  let tvfConnected = false;
  let tvfError: string | null = null;

  try {
    leagueMatches = await getTVFMatches();
    tvfConnected = true;
  } catch (error) {
    tvfError =
      error instanceof Error
        ? error.message
        : "Bilinmeyen TVF bağlantı hatası";
  }

  let cevResult: {
    matches: MatchData[];
    connected: boolean;
    errors: string[];
  };

  try {
    cevResult = await getCEVMatches();
  } catch {
    cevResult = {
      matches: fallbackMatches.filter(
        (match) => match.competition === CEV
      ),
      connected: false,
      errors: ["CEV bağlantısı başarısız; yedek kayıtlar kullanıldı."],
    };
  }

  const cupMatches = fallbackMatches.filter(
    (match) => match.competition === CUP
  );

  const allMatches = [
    ...leagueMatches,
    ...cupMatches,
    ...cevResult.matches,
  ];

  const uniqueMatches = new Map<string, MatchData>();

  for (const match of allMatches) {
    const key = `${match.date.slice(0, 10)}-${normalize(match.home)}-${normalize(match.away)}-${match.competition}`;
    uniqueMatches.set(key, match);
  }

  const sortedMatches = [...uniqueMatches.values()].sort(
    (a, b) =>
      new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  return NextResponse.json({
    success: true,
    team: FB,
    season: "2026-2027",
    source: "TVF canlı fikstürü + CEV canlı skor API + kupa kayıtları",
    tvfConnected,
    cevConnected: cevResult.connected,
    tvfError,
    cevErrors: cevResult.errors,
    lastUpdated: new Date().toISOString(),
    total: sortedMatches.length,
    leagueMatches: leagueMatches.length,
    cupMatches: cupMatches.length,
    cevMatches: cevResult.matches.length,
    matches: sortedMatches,
  });
}
