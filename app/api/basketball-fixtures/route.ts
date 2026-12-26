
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

const BSL = "Türkiye Sigorta Basketbol Süper Ligi";
const EL = "EuroLeague";
const PC = "Cumhurbaşkanlığı Kupası";
const FB = "Fenerbahçe Tarfin";

const matches: MatchData[] = [
  // CUMHURBAŞKANLIĞI KUPASI
  {
    id: "pc-2026-09-22-besiktas",
    date: "2026-09-22T20:00:00+03:00",
    home: FB,
    away: "Beşiktaş",
    competition: PC,
    homeScore: 72,
    awayScore: 59,
  },

  // TÜRKİYE LİGİ
  {
    id: "bsl-2026-12-06-trabzonspor",
    date: "2026-12-06T13:00:00+03:00",
    home: FB, away: "Trabzonspor", competition: BSL,
    homeScore: 105, awayScore: 74,
  },
  {
    id: "bsl-2026-12-12-bandirma",
    date: "2026-12-12T13:00:00+03:00",
    home: "Pizzabulls Bordo Bandırma", away: FB, competition: BSL,
    homeScore: 91, awayScore: 101,
  },
  {
    id: "bsl-2026-12-20-turktelekom",
    date: "2026-12-20T15:30:00+03:00",
    home: FB, away: "Türk Telekom", competition: BSL,
    homeScore: 72, awayScore: 70,
  },
  {
    id: "bsl-2026-12-26-denizli",
    date: "2026-12-26T13:00:00+03:00",
    home: "Merkezefendi Belediyesi Denizli Basket", away: FB, competition: BSL,
    homeScore: null, awayScore: null,
  },
  {
    id: "bsl-2027-01-02-galatasaray",
    date: "2027-01-02T15:30:00+03:00",
    home: FB, away: "Galatasaray MCT Technic", competition: BSL,
    homeScore: null, awayScore: null,
  },
  {
    id: "bsl-2027-01-09-erokspor",
    date: "2027-01-09T20:30:00+03:00",
    home: "Esenler Erokspor", away: FB, competition: BSL,
    homeScore: null, awayScore: null,
  },
  {
    id: "bsl-2027-01-16-bahcesehir",
    date: "2027-01-16T00:00:00+03:00",
    home: FB, away: "Bahçeşehir Koleji", competition: BSL,
    homeScore: null, awayScore: null,
  },
  {
    id: "bsl-2027-01-23-korfez",
    date: "2027-01-23T00:00:00+03:00",
    home: "Biotekno Körfez Basket", away: FB, competition: BSL,
    homeScore: null, awayScore: null,
  },
  {
    id: "bsl-2027-01-30-cayirova",
    date: "2027-01-30T00:00:00+03:00",
    home: FB, away: "Çayırova Belediyesi", competition: BSL,
    homeScore: null, awayScore: null,
  },
  {
    id: "bsl-2027-02-06-petkim",
    date: "2027-02-06T00:00:00+03:00",
    home: "Aliağa Petkimspor", away: FB, competition: BSL,
    homeScore: null, awayScore: null,
  },
  {
    id: "bsl-2027-02-13-karsiyaka",
    date: "2027-02-13T00:00:00+03:00",
    home: FB, away: "Karşıyaka", competition: BSL,
    homeScore: null, awayScore: null,
  },
  {
    id: "bsl-2027-03-06-tofas",
    date: "2027-03-06T00:00:00+03:00",
    home: "Tofaş", away: FB, competition: BSL,
    homeScore: null, awayScore: null,
  },
  {
    id: "bsl-2027-03-13-bursaspor",
    date: "2027-03-13T00:00:00+03:00",
    home: FB, away: "Bursaspor Basketbol", competition: BSL,
    homeScore: null, awayScore: null,
  },
  {
    id: "bsl-2027-03-20-anadolu-efes",
    date: "2027-03-20T00:00:00+03:00",
    home: "Anadolu Efes", away: FB, competition: BSL,
    homeScore: null, awayScore: null,
  },
  {
    id: "bsl-2027-03-27-besiktas",
    date: "2027-03-27T00:00:00+03:00",
    home: FB, away: "Beşiktaş", competition: BSL,
    homeScore: null, awayScore: null,
  },
  {
    id: "bsl-2027-04-02-trabzonspor",
    date: "2027-04-02T00:00:00+03:00",
    home: "Trabzonspor", away: FB, competition: BSL,
    homeScore: null, awayScore: null,
  },
  {
    id: "bsl-2027-04-09-bandirma",
    date: "2027-04-09T00:00:00+03:00",
    home: FB, away: "Bordo Bandırma", competition: BSL,
    homeScore: null, awayScore: null,
  },
  {
    id: "bsl-2027-04-17-turktelekom",
    date: "2027-04-17T00:00:00+03:00",
    home: "Türk Telekom", away: FB, competition: BSL,
    homeScore: null, awayScore: null,
  },
  {
    id: "bsl-2027-04-23-denizli",
    date: "2027-04-23T00:00:00+03:00",
    home: FB, away: "Merkezefendi Belediyesi Denizli Basket", competition: BSL,
    homeScore: null, awayScore: null,
  },
  {
    id: "bsl-2027-04-30-galatasaray",
    date: "2027-04-30T00:00:00+03:00",
    home: "Galatasaray MCT Technic", away: FB, competition: BSL,
    homeScore: null, awayScore: null,
  },
  {
    id: "bsl-2027-05-07-erokspor",
    date: "2027-05-07T00:00:00+03:00",
    home: FB, away: "Esenler Erokspor", competition: BSL,
    homeScore: null, awayScore: null,
  },

  // EUROLEAGUE - İLK YARI
  {
    id: "el-2026-09-25-virtus",
    date: "2026-09-25T00:00:00+03:00",
    home: FB, away: "Virtus Bologna", competition: EL,
    homeScore: 78, awayScore: 68,
  },
  {
    id: "el-2026-09-29-bayern",
    date: "2026-09-29T00:00:00+03:00",
    home: FB, away: "Bayern Münih", competition: EL,
    homeScore: 100, awayScore: 76,
  },
  {
    id: "el-2026-10-02-dubai",
    date: "2026-10-02T00:00:00+03:00",
    home: FB, away: "Dubai Basketball", competition: EL,
    homeScore: 76, awayScore: 66,
  },
  {
    id: "el-2026-10-08-panathinaikos",
    date: "2026-10-08T00:00:00+03:00",
    home: "Panathinaikos", away: FB, competition: EL,
    homeScore: 92, awayScore: 74,
  },
  {
    id: "el-2026-10-13-zalgiris",
    date: "2026-10-13T00:00:00+03:00",
    home: FB, away: "Žalgiris Kaunas", competition: EL,
    homeScore: 99, awayScore: 80,
  },
  {
    id: "el-2026-10-15-partizan",
    date: "2026-10-15T00:00:00+03:00",
    home: FB, away: "Partizan", competition: EL,
    homeScore: 74, awayScore: 65,
  },
  {
    id: "el-2026-10-23-olympiacos",
    date: "2026-10-23T00:00:00+03:00",
    home: "Olympiacos", away: FB, competition: EL,
    homeScore: 61, awayScore: 64,
  },
  {
    id: "el-2026-10-27-valencia",
    date: "2026-10-27T00:00:00+03:00",
    home: "Valencia Basket", away: FB, competition: EL,
    homeScore: 86, awayScore: 78,
  },
  {
    id: "el-2026-10-29-real-madrid",
    date: "2026-10-29T00:00:00+03:00",
    home: "Real Madrid", away: FB, competition: EL,
    homeScore: 95, awayScore: 76,
  },
  {
    id: "el-2026-11-05-baskonia",
    date: "2026-11-05T00:00:00+03:00",
    home: FB, away: "Baskonia", competition: EL,
    homeScore: 84, awayScore: 65,
  },
  {
    id: "el-2026-11-11-paris",
    date: "2026-11-11T00:00:00+03:00",
    home: "Paris Basketball", away: FB, competition: EL,
    homeScore: 111, awayScore: 109,
  },
  {
    id: "el-2026-11-17-asvel",
    date: "2026-11-17T00:00:00+03:00",
    home: FB, away: "ASVEL", competition: EL,
    homeScore: 115, awayScore: 81,
  },
  {
    id: "el-2026-11-19-milano",
    date: "2026-11-19T00:00:00+03:00",
    home: "Olimpia Milano", away: FB, competition: EL,
    homeScore: 78, awayScore: 70,
  },
  {
    id: "el-2026-11-24-barcelona",
    date: "2026-11-24T00:00:00+03:00",
    home: "Barcelona", away: FB, competition: EL,
    homeScore: 77, awayScore: 83,
  },
  {
    id: "el-2026-12-03-crvena-zvezda",
    date: "2026-12-03T00:00:00+03:00",
    home: FB, away: "Crvena Zvezda", competition: EL,
    homeScore: 95, awayScore: 85,
  },
  {
    id: "el-2026-12-10-anadolu-efes",
    date: "2026-12-10T00:00:00+03:00",
    home: FB, away: "Anadolu Efes", competition: EL,
    homeScore: 86, awayScore: 79,
  },
  {
    id: "el-2026-12-15-hapoel",
    date: "2026-12-15T00:00:00+03:00",
    home: FB, away: "Hapoel Tel Aviv", competition: EL,
    homeScore: 75, awayScore: 65,
  },
  {
    id: "el-2026-12-17-maccabi",
    date: "2026-12-17T00:00:00+03:00",
    home: FB, away: "Maccabi Tel Aviv", competition: EL,
    homeScore: 98, awayScore: 85,
  },
  {
    id: "el-2026-12-22-besiktas",
    date: "2026-12-22T00:00:00+03:00",
    home: "Beşiktaş", away: FB, competition: EL,
    homeScore: 71, awayScore: 90,
  },

  // EUROLEAGUE - İKİNCİ YARI
  {
    id: "el-2026-12-29-panathinaikos",
    date: "2026-12-29T20:45:00+03:00",
    home: FB, away: "Panathinaikos", competition: EL,
    homeScore: null, awayScore: null,
  },
  {
    id: "el-2027-01-07-anadolu-efes",
    date: "2027-01-07T20:30:00+03:00",
    home: "Anadolu Efes", away: FB, competition: EL,
    homeScore: null, awayScore: null,
  },
  {
    id: "el-2027-01-12-dubai",
    date: "2027-01-12T19:00:00+03:00",
    home: "Dubai Basketball", away: FB, competition: EL,
    homeScore: null, awayScore: null,
  },
  {
    id: "el-2027-01-15-partizan",
    date: "2027-01-15T22:45:00+03:00",
    home: "Partizan", away: FB, competition: EL,
    homeScore: null, awayScore: null,
  },
  {
    id: "el-2027-01-21-besiktas",
    date: "2027-01-21T20:45:00+03:00",
    home: FB, away: "Beşiktaş", competition: EL,
    homeScore: null, awayScore: null,
  },
  {
    id: "el-2027-01-29-real-madrid",
    date: "2027-01-29T20:45:00+03:00",
    home: FB, away: "Real Madrid", competition: EL,
    homeScore: null, awayScore: null,
  },
  {
    id: "el-2027-02-02-baskonia",
    date: "2027-02-02T22:30:00+03:00",
    home: "Baskonia", away: FB, competition: EL,
    homeScore: null, awayScore: null,
  },
  {
    id: "el-2027-02-05-asvel",
    date: "2027-02-05T22:00:00+03:00",
    home: "ASVEL", away: FB, competition: EL,
    homeScore: null, awayScore: null,
  },
  {
    id: "el-2027-02-12-milano",
    date: "2027-02-12T20:45:00+03:00",
    home: FB, away: "Olimpia Milano", competition: EL,
    homeScore: null, awayScore: null,
  },
  {
    id: "el-2027-03-05-crvena-zvezda",
    date: "2027-03-05T22:00:00+03:00",
    home: "Crvena Zvezda", away: FB, competition: EL,
    homeScore: null, awayScore: null,
  },
  {
    id: "el-2027-03-09-virtus",
    date: "2027-03-09T22:30:00+03:00",
    home: "Virtus Bologna", away: FB, competition: EL,
    homeScore: null, awayScore: null,
  },
  {
    id: "el-2027-03-12-valencia",
    date: "2027-03-12T20:45:00+03:00",
    home: FB, away: "Valencia Basket", competition: EL,
    homeScore: null, awayScore: null,
  },
  {
    id: "el-2027-03-18-paris",
    date: "2027-03-18T20:45:00+03:00",
    home: FB, away: "Paris Basketball", competition: EL,
    homeScore: null, awayScore: null,
  },
  {
    id: "el-2027-03-23-hapoel",
    date: "2027-03-23T21:45:00+03:00",
    home: "Hapoel Tel Aviv", away: FB, competition: EL,
    homeScore: null, awayScore: null,
  },
  {
    id: "el-2027-03-26-barcelona",
    date: "2027-03-26T20:45:00+03:00",
    home: FB, away: "Barcelona", competition: EL,
    homeScore: null, awayScore: null,
  },
  {
    id: "el-2027-04-01-maccabi",
    date: "2027-04-01T21:05:00+03:00",
    home: "Maccabi Tel Aviv", away: FB, competition: EL,
    homeScore: null, awayScore: null,
  },
  {
    id: "el-2027-04-06-olympiacos",
    date: "2027-04-06T20:30:00+03:00",
    home: FB, away: "Olympiacos", competition: EL,
    homeScore: null, awayScore: null,
  },
  {
    id: "el-2027-04-08-bayern",
    date: "2027-04-08T21:00:00+03:00",
    home: "Bayern Münih", away: FB, competition: EL,
    homeScore: null, awayScore: null,
  },
  {
    id: "el-2027-04-15-zalgiris",
    date: "2027-04-15T20:00:00+03:00",
    home: "Žalgiris Kaunas", away: FB, competition: EL,
    homeScore: null, awayScore: null,
  },
];

export async function GET() {
  const sortedMatches = [...matches].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  return NextResponse.json({
    success: true,
    source: "EuroLeague, TBF ve basketbol fikstür kayıtları",
    team: "Fenerbahçe Erkek Basketbol",
    season: "2026-2027",
    total: sortedMatches.length,
    euroLeagueMatches: sortedMatches.filter(
      match => match.competition === EL
    ).length,
    leagueMatches: sortedMatches.filter(
      match => match.competition === BSL
    ).length,
    presidentialCupMatches: sortedMatches.filter(
      match => match.competition === PC
    ).length,
    matches: sortedMatches,
  });
}
