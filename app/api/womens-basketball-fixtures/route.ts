
import { NextResponse } from "next/server";

type MatchData = {
  id: string;
  date: string;
  home: string;
  away: string;
  competition: string;
  homeScore: number | null;
  awayScore: number | null;
};

const KBSL = "Halkbank Kadınlar Basketbol Süper Ligi";
const ELW = "EuroLeague Women";
const FB = "Fenerbahçe Tarfin";
const CCUP = "Cumhurbaşkanlığı Kadınlar Basketbol Kupası";
const TURKISH_CUP = "Halkbank Kadınlar Türkiye Kupası";

const matches: MatchData[] = [
  // KADINLAR BASKETBOL SÜPER LİGİ
  {
    id: "wkbsl-2026-09-26-emlak-konut",
    date: "2026-09-26T00:00:00+03:00",
    home: FB, away: "Emlak Konut", competition: KBSL,
    homeScore: 87, awayScore: 78,
  },
  {
    id: "wkbsl-2026-10-03-nesibe-aydin",
    date: "2026-10-03T00:00:00+03:00",
    home: "Nesibe Aydın", away: FB, competition: KBSL,
    homeScore: 69, awayScore: 88,
  },
  {
    id: "wkbsl-2026-10-10-kayseri",
    date: "2026-10-10T00:00:00+03:00",
    home: FB, away: "Melikgazi Kayseri Basketbol", competition: KBSL,
    homeScore: 99, awayScore: 70,
  },
  {
    id: "wkbsl-2026-10-17-besiktas",
    date: "2026-10-17T00:00:00+03:00",
    home: "Beşiktaş BOA", away: FB, competition: KBSL,
    homeScore: 81, awayScore: 69,
  },
  {
    id: "wkbsl-2026-10-24-turgutlu",
    date: "2026-10-24T00:00:00+03:00",
    home: FB, away: "Turgutlu Belediyespor", competition: KBSL,
    homeScore: 84, awayScore: 57,
  },
  {
    id: "wkbsl-2026-11-07-botas",
    date: "2026-11-07T00:00:00+03:00",
    home: "BOTAŞ", away: FB, competition: KBSL,
    homeScore: 60, awayScore: 88,
  },
  {
    id: "wkbsl-2026-11-22-ormanspor",
    date: "2026-11-22T00:00:00+03:00",
    home: FB, away: "OGM Ormanspor", competition: KBSL,
    homeScore: 101, awayScore: 48,
  },
  {
    id: "wkbsl-2026-11-28-galatasaray",
    date: "2026-11-28T00:00:00+03:00",
    home: "Galatasaray Çağdaş Faktoring", away: FB, competition: KBSL,
    homeScore: 73, awayScore: 69,
  },
  {
    id: "wkbsl-2026-12-05-istanbul-genc",
    date: "2026-12-05T00:00:00+03:00",
    home: FB, away: "İstanbul Gençlik Spor", competition: KBSL,
    homeScore: 96, awayScore: 76,
  },
  {
    id: "wkbsl-2026-12-12-mersin",
    date: "2026-12-12T00:00:00+03:00",
    home: "Çimsa ÇBK Mersin", away: FB, competition: KBSL,
    homeScore: 81, awayScore: 89,
  },
  {
    id: "wkbsl-2026-12-20-emlak-konut",
    date: "2026-12-20T00:00:00+03:00",
    home: "Emlak Konut", away: FB, competition: KBSL,
    homeScore: 59, awayScore: 75,
  },
  {
    id: "wkbsl-2026-12-30-nesibe-aydin",
    date: "2026-12-30T00:00:00+03:00",
    home: FB, away: "Nesibe Aydın", competition: KBSL,
    homeScore: null, awayScore: null,
  },
  {
    id: "wkbsl-2027-01-03-kayseri",
    date: "2027-01-03T00:00:00+03:00",
    home: "Melikgazi Kayseri Basketbol", away: FB, competition: KBSL,
    homeScore: null, awayScore: null,
  },
  {
    id: "wkbsl-2027-01-09-besiktas",
    date: "2027-01-09T00:00:00+03:00",
    home: FB, away: "Beşiktaş BOA", competition: KBSL,
    homeScore: null, awayScore: null,
  },
  {
    id: "wkbsl-2027-01-16-turgutlu",
    date: "2027-01-16T00:00:00+03:00",
    home: "Turgutlu Belediyespor", away: FB, competition: KBSL,
    homeScore: null, awayScore: null,
  },
  {
    id: "wkbsl-2027-01-30-botas",
    date: "2027-01-30T00:00:00+03:00",
    home: FB, away: "BOTAŞ", competition: KBSL,
    homeScore: null, awayScore: null,
  },
  {
    id: "wkbsl-2027-02-06-ormanspor",
    date: "2027-02-06T00:00:00+03:00",
    home: "OGM Ormanspor", away: FB, competition: KBSL,
    homeScore: null, awayScore: null,
  },
  {
    id: "wkbsl-2027-02-20-galatasaray",
    date: "2027-02-20T00:00:00+03:00",
    home: FB, away: "Galatasaray Çağdaş Faktoring", competition: KBSL,
    homeScore: null, awayScore: null,
  },
  {
    id: "wkbsl-2027-02-28-istanbul-genc",
    date: "2027-02-28T00:00:00+03:00",
    home: "İstanbul Gençlik Spor", away: FB, competition: KBSL,
    homeScore: null, awayScore: null,
  },
  {
    id: "wkbsl-2027-03-06-mersin",
    date: "2027-03-06T00:00:00+03:00",
    home: FB, away: "Çimsa ÇBK Mersin", competition: KBSL,
    homeScore: null, awayScore: null,
  },

  // EUROLEAGUE WOMEN
  {
    id: "elw-2026-10-14-valencia",
    date: "2026-10-14T00:00:00+03:00",
    home: "Valencia Basket", away: FB, competition: ELW,
    homeScore: 69, awayScore: 88,
  },
  {
    id: "elw-2026-10-21-rapid",
    date: "2026-10-21T00:00:00+03:00",
    home: "CS Rapid București", away: FB, competition: ELW,
    homeScore: 51, awayScore: 101,
  },
  {
    id: "elw-2026-10-28-flammes-carolo",
    date: "2026-10-28T00:00:00+03:00",
    home: FB, away: "Flammes Carolo", competition: ELW,
    homeScore: 81, awayScore: 71,
  },
  {
    id: "elw-2026-11-03-valencia",
    date: "2026-11-03T00:00:00+03:00",
    home: FB, away: "Valencia Basket", competition: ELW,
    homeScore: 71, awayScore: 73,
  },
  {
    id: "elw-2026-11-25-rapid",
    date: "2026-11-25T00:00:00+03:00",
    home: FB, away: "CS Rapid București", competition: ELW,
    homeScore: 107, awayScore: 62,
  },
  {
    id: "elw-2026-12-02-flammes-carolo",
    date: "2026-12-02T00:00:00+03:00",
    home: "Flammes Carolo", away: FB, competition: ELW,
    homeScore: 48, awayScore: 77,
  },
  {
    id: "elw-2026-12-16-bourges",
    date: "2026-12-16T00:00:00+03:00",
    home: FB, away: "Bourges Basket", competition: ELW,
    homeScore: 87, awayScore: 58,
  },
  {
    id: "elw-2027-01-06-emlak-konut",
    date: "2027-01-06T00:00:00+03:00",
    home: "Emlak Konut", away: FB, competition: ELW,
    homeScore: null, awayScore: null,
  },
  {
    id: "elw-2027-01-13-usk-praha",
    date: "2027-01-13T00:00:00+03:00",
    home: FB, away: "ZVVZ USK Praha", competition: ELW,
    homeScore: null, awayScore: null,
  },
  {
    id: "elw-2027-01-20-bourges",
    date: "2027-01-20T00:00:00+03:00",
    home: "Bourges Basket", away: FB, competition: ELW,
    homeScore: null, awayScore: null,
  },
  {
    id: "elw-2027-01-26-emlak-konut",
    date: "2027-01-26T00:00:00+03:00",
    home: FB, away: "Emlak Konut", competition: ELW,
    homeScore: null, awayScore: null,
  },
  {
    id: "elw-2027-02-02-usk-praha",
    date: "2027-02-02T00:00:00+03:00",
    home: "ZVVZ USK Praha", away: FB, competition: ELW,
    homeScore: null, awayScore: null,
  },

  // CUMHURBAŞKANLIĞI KADINLAR BASKETBOL KUPASI
  {
    id: "ccup-2026-12-09-galatasaray",
    date: "2026-12-09T19:00:00+03:00",
    home: FB,
    away: "Galatasaray Çağdaş Faktoring",
    competition: CCUP,
    homeScore: 76,
    awayScore: 72,
  },

  // HALKBANK KADINLAR TÜRKİYE KUPASI
  {
    id: "wtc-2026-12-25-nesibe-aydin",
    date: "2026-12-25T20:30:00+03:00",
    home: FB,
    away: "Nesibe Aydın Okulları",
    competition: TURKISH_CUP,
    homeScore: 88,
    awayScore: 55,
  },
  {
    id: "wtc-2026-12-27-final",
    date: "2026-12-27T18:00:00+03:00",
    home: FB,
    away: "Galatasaray Çağdaş Faktoring",
    competition: TURKISH_CUP,
    homeScore: null,
    awayScore: null,
  },
];

export async function GET() {
  const sortedMatches = [...matches].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  return NextResponse.json({
    success: true,
    source: "TBF ve EuroLeague Women fikstür kayıtları",
    team: "Fenerbahçe Tarfin Kadın Basketbol",
    season: "2026-2027",
    total: sortedMatches.length,
    leagueMatches: sortedMatches.filter(
      match => match.competition === KBSL
    ).length,
    euroLeagueWomenMatches: sortedMatches.filter(
      match => match.competition === ELW
    ).length,
    presidentialCupMatches: sortedMatches.filter(
      match => match.competition === CCUP
    ).length,
    turkishCupMatches: sortedMatches.filter(
      match => match.competition === TURKISH_CUP
    ).length,
    matches: sortedMatches,
  });
}
