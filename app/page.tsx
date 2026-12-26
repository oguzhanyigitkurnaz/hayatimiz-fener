
'use client';

import { useEffect, useMemo, useState } from 'react';

type SportId = 'home' | 'football' | 'basketball' | 'womenBasketball' | 'volleyball';

type Match = {
  id: string;
  home: string;
  away: string;
  competition: string;
  date: string | null;
  time?: string | null;
  venue?: string | null;
  homeScore: number | null;
  awayScore: number | null;
  source?: string;
  sport: string;
};

type Sport = {
  id: SportId;
  name: string;
  short: string;
  description: string;
  icon: string;
};

type Trophy = {
  sport: string;
  name: string;
  season: string;
  icon: string;
};

const sports: Sport[] = [
  { id: 'football', name: 'Futbol', short: 'FUTBOL', description: 'Fenerbahçe Futbol Takımı', icon: '⚽' },
  { id: 'basketball', name: 'Erkek Basketbol', short: 'ERKEK BASKETBOL', description: 'Fenerbahçe Erkek Basketbol Takımı', icon: '🏀' },
  { id: 'womenBasketball', name: 'Kadın Basketbol', short: 'KADIN BASKETBOL', description: 'Fenerbahçe Kadın Basketbol Takımı', icon: '🏀' },
  { id: 'volleyball', name: 'Kadın Voleybol', short: 'KADIN VOLEYBOL', description: 'Fenerbahçe Kadın Voleybol Takımı', icon: '🏐' }
];

const months = [
  'OCAK', 'ŞUBAT', 'MART', 'NİSAN', 'MAYIS', 'HAZİRAN',
  'TEMMUZ', 'AĞUSTOS', 'EYLÜL', 'EKİM', 'KASIM', 'ARALIK'
];

function normalize(value: string) {
  return value.toLocaleLowerCase('tr-TR')
    .replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i')
    .replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u')
    .replace(/[^a-z0-9]/g, '');
}

function teamName(name: string) {
  return name
    .replace('FENERBAHÇE A.Ş.', 'Fenerbahçe')
    .replace('A.Ş.', '')
    .replace(/Fenerbahçe Beko/gi, 'Fenerbahçe')
    .replace(/Fenerbahçe Opet/gi, 'Fenerbahçe')
    .trim();
}

function isFenerbahce(name: string) {
  return normalize(name).includes('fenerbah');
}

function matchKey(match: Match) {
  const date = match.date ? match.date.slice(0, 10) : '';
  const teams = [normalize(match.home), normalize(match.away)].sort();
  return `${date}|${teams.join('-')}|${normalize(match.competition)}`;
}

function getMatchDateTime(match: Match): number | null {
  if (!match.date) return null;

  const datePart = match.date.slice(0, 10);

  if (match.time && /^\d{1,2}:\d{2}$/.test(match.time)) {
    const timestamp = new Date(
      `${datePart}T${match.time.padStart(5, '0')}:00+03:00`
    ).getTime();

    return Number.isNaN(timestamp) ? null : timestamp;
  }

  if (match.date.includes('T')) {
    const timestamp = new Date(match.date).getTime();
    return Number.isNaN(timestamp) ? null : timestamp;
  }

  return null;
}

function getMatchDayTimestamp(match: Match): number | null {
  if (!match.date) return null;
  const timestamp = new Date(
    `${match.date.slice(0, 10)}T00:00:00+03:00`
  ).getTime();

  return Number.isNaN(timestamp) ? null : timestamp;
}

function formatMatchTime(match: Match) {
  if (match.time && match.time !== 'SAAT BİLGİSİ YOK') return match.time;
  return 'SAAT BİLGİSİ YOK';
}

function formatCountdown(match: Match, now: number) {
  const kickoff = getMatchDateTime(match);

  if (kickoff === null) return 'SAAT BEKLENİYOR';

  const difference = kickoff - now;
  if (difference <= 0) return 'MAÇ BAŞLADI';

  const days = Math.floor(difference / 86400000);
  const hours = Math.floor((difference % 86400000) / 3600000);
  const minutes = Math.floor((difference % 3600000) / 60000);
  const seconds = Math.floor((difference % 60000) / 1000);

  return `${days}g ${hours}s ${minutes}d ${seconds}sn`;
}

function getFenerbahceResult(match: Match) {
  const homeScore = Number(match.homeScore);
  const awayScore = Number(match.awayScore);

  if (
    match.homeScore === null ||
    match.awayScore === null ||
    match.homeScore === undefined ||
    match.awayScore === undefined ||
    !Number.isFinite(homeScore) ||
    !Number.isFinite(awayScore)
  ) return null;

  const fenerIsHome = isFenerbahce(match.home);
  const fenerIsAway = isFenerbahce(match.away);

  if (!fenerIsHome && !fenerIsAway) return null;

  if (homeScore === awayScore) {
    return { label: 'BERABERLİK', type: 'draw' as const };
  }

  const fenerWon = fenerIsHome
    ? homeScore > awayScore
    : awayScore > homeScore;

  return fenerWon
    ? { label: 'GALİBİYET', type: 'win' as const }
    : { label: 'MAĞLUBİYET', type: 'loss' as const };
}

function getAutomaticTrophies(matches: Match[], sport: Sport): Trophy[] {
  const seasonStart = new Date('2026-08-01T00:00:00+03:00');

  const finalMatches = matches.filter(match => {
    if (!match.date || match.sport !== sport.short) return false;

    const date = new Date(`${match.date.slice(0, 10)}T12:00:00+03:00`);
    const result = getFenerbahceResult(match);

    if (Number.isNaN(date.getTime()) || date < seasonStart) return false;
    if (result?.type !== 'win') return false;

    return normalize(match.competition).includes('final');
  });

  const trophies: Trophy[] = [];

  finalMatches.forEach(match => {
    if (trophies.some(trophy => trophy.name === match.competition)) return;

    trophies.push({
      sport: sport.name,
      name: match.competition,
      season: '2026 / 2027',
      icon: sport.icon
    });
  });

  return trophies;
}

function MatchCard({ match }: { match: Match }) {
  const finished =
    match.homeScore !== null &&
    match.homeScore !== undefined &&
    match.awayScore !== null &&
    match.awayScore !== undefined;

  const result = getFenerbahceResult(match);
  const date = match.date ? new Date(match.date) : null;

  return (
    <article className="match-card">
      <div className="match-card-top">
        <span className="competition">{match.competition}</span>
        {finished && result ? (
          <span className={`result-badge ${result.type}`}>{result.label}</span>
        ) : (
          <span className="match-status">{finished ? 'TAMAMLANDI' : 'BEKLENİYOR'}</span>
        )}
      </div>

      <div className="match-teams">
        <div className="match-team"><strong>{teamName(match.home)}</strong></div>
        <div className={`match-score ${result ? `score-${result.type}` : ''}`}>
          {finished ? `${match.homeScore} - ${match.awayScore}` : 'VS'}
        </div>
        <div className="match-team"><strong>{teamName(match.away)}</strong></div>
      </div>

      <div className="match-card-bottom">
        <span>
          {date && !Number.isNaN(date.getTime())
            ? date.toLocaleDateString('tr-TR', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                timeZone: 'Europe/Istanbul'
              })
            : 'Tarih açıklanmadı'}
          {' • '}{formatMatchTime(match)}
        </span>
        {match.venue && <span>{match.venue}</span>}
      </div>
    </article>
  );
}

function Table({
  data,
  type = 'basketball',
  loading,
  error
}: {
  data: any[];
  type?: string;
  loading: boolean;
  error: string;
}) {
  if (loading) return <div className="empty-state">Puan durumu yükleniyor...</div>;
  if (error) return <div className="empty-state">{error}</div>;
  if (!data.length) return <div className="empty-state">Puan durumu bulunamadı.</div>;

  const isFootball = type === 'football';
  const isVolleyball = type === 'volleyball';

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>#</th><th>TAKIM</th><th>O</th><th>G</th>
            {isFootball && <th>B</th>}
            <th>M</th><th>AV.</th><th>PUAN</th>
          </tr>
        </thead>
        <tbody>
          {data.map((team: any, index: number) => {
            const fener = isFenerbahce(team.team);
            const difference = isVolleyball
              ? team.setDifference ?? 0
              : team.goalDifference ?? team.pointDifference ?? 0;

            return (
              <tr key={`${team.position ?? index}-${team.team}`} className={fener ? 'fener-row' : ''}>
                <td>
                  <span className={`position-number ${fener ? 'highlight-number' : ''}`}>
                    {team.position ?? index + 1}
                  </span>
                </td>
                <td>
                  <span className="team-name">
                    {fener ? 'FENERBAHÇE' : teamName(team.team).toLocaleUpperCase('tr-TR')}
                  </span>
                </td>
                <td>{team.played ?? 0}</td>
                <td>{team.won ?? 0}</td>
                {isFootball && <td>{team.draw ?? team.drawn ?? team.draws ?? 0}</td>}
                <td>{team.lost ?? 0}</td>
                <td>{difference > 0 ? `+${difference}` : difference}</td>
                <td className="points-cell">{team.points ?? 0}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function EuroLeagueTable({
  data,
  loading,
  error
}: {
  data: any[];
  loading: boolean;
  error: string;
}) {
  if (loading) return <div className="empty-state">EuroLeague verileri yükleniyor...</div>;
  if (error) return <div className="empty-state">{error}</div>;
  if (!data.length) return <div className="empty-state">Puan durumu bulunamadı.</div>;

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr><th>#</th><th>TAKIM</th><th>O</th><th>G</th><th>M</th><th>G%</th><th>AV.</th></tr>
        </thead>
        <tbody>
          {data.map((team: any, index: number) => {
            const fener = isFenerbahce(team.team);

            return (
              <tr key={`${team.position ?? index}-${team.team}`} className={fener ? 'fener-row' : ''}>
                <td>
                  <span className={`position-number ${fener ? 'highlight-number' : ''}`}>
                    {team.position ?? index + 1}
                  </span>
                </td>
                <td>
                  <span className="team-name">
                    {fener ? 'FENERBAHÇE' : teamName(team.team).toLocaleUpperCase('tr-TR')}
                  </span>
                </td>
                <td>{team.played}</td>
                <td>{team.won}</td>
                <td>{team.lost}</td>
                <td>{team.winPercentage}</td>
                <td className="points-cell">
                  {team.pointDifference > 0 ? `+${team.pointDifference}` : team.pointDifference}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function Home() {
  const [activeSport, setActiveSport] = useState<SportId>('home');
  const [matches, setMatches] = useState<Match[]>([]);
  const [now, setNow] = useState(Date.now());
  const [month, setMonth] = useState(new Date().getMonth());
  const [year, setYear] = useState(new Date().getFullYear());
  const [statsYear, setStatsYear] = useState(new Date().getFullYear());

  const [loading, setLoading] = useState(true);
  const [matchError, setMatchError] = useState('');

  const [footballStandings, setFootballStandings] = useState<any[]>([]);
  const [basketballStandings, setBasketballStandings] = useState<any[]>([]);
  const [womenBasketballStandings, setWomenBasketballStandings] = useState<any[]>([]);
  const [euroLeagueStandings, setEuroLeagueStandings] = useState<any[]>([]);
  const [womenEuroLeagueGroups, setWomenEuroLeagueGroups] = useState<any[]>([]);
  const [volleyballStandings, setVolleyballStandings] = useState<any[]>([]);
  const [cevStandings, setCevStandings] = useState<any[]>([]);

  const [standingsLoading, setStandingsLoading] = useState(true);
  const [standingsErrors, setStandingsErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    async function fetchJson(url: string) {
      const response = await fetch(url, { cache: 'no-store' });
      if (!response.ok) throw new Error('Bağlantı hatası');
      return response.json();
    }

    async function loadMatches() {
      try {
        setMatchError('');

        const endpoints = [
          { url: '/api/official-fixtures', name: 'TFF', sport: 'FUTBOL' },
          { url: '/api/football-extra', name: 'UEFA', sport: 'FUTBOL' },
          { url: '/api/basketball-fixtures', name: 'Erkek basketbol', sport: 'ERKEK BASKETBOL' },
          { url: '/api/womens-basketball-fixtures', name: 'Kadın basketbol', sport: 'KADIN BASKETBOL' },
          { url: '/api/womens-volleyball-fixtures', name: 'Kadın voleybol', sport: 'KADIN VOLEYBOL' }
        ];

        const results = await Promise.allSettled(
          endpoints.map(endpoint => fetchJson(endpoint.url))
        );

        const combined: Match[] = [];
        const failed: string[] = [];

        results.forEach((result, index) => {
          const endpoint = endpoints[index];

          if (result.status === 'fulfilled' && result.value.success) {
            const received = (result.value.matches || []).map((match: any) => ({
              ...match,
              homeScore: match.homeScore == null ? null : Number(match.homeScore),
              awayScore: match.awayScore == null ? null : Number(match.awayScore),
              source: match.source || endpoint.name,
              sport: endpoint.sport
            }));

            combined.push(...received);
          } else {
            failed.push(endpoint.name);
          }
        });

        const unique = Array.from(
          new Map(combined.map(match => [matchKey(match), match])).values()
        );

        setMatches(unique);

        if (!unique.length) {
          setMatchError('Fikstür verileri alınamadı. API bağlantılarını kontrol edin.');
        } else if (failed.length) {
          setMatchError(`${failed.join(', ')} kaynağına ulaşılamadı. Diğer maçlar gösteriliyor.`);
        }
      } catch {
        setMatchError('Fikstür verileri alınırken bir hata oluştu.');
      } finally {
        setLoading(false);
      }
    }

    loadMatches();
    const interval = setInterval(loadMatches, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    async function fetchJson(url: string) {
      const response = await fetch(url, { cache: 'no-store' });
      if (!response.ok) throw new Error('Bağlantı hatası');
      return response.json();
    }

    async function loadStandings() {
      setStandingsLoading(true);

      const requests = [
        { key: 'football', url: '/api/football-standings', update: setFootballStandings, field: 'standings' },
        { key: 'basketball', url: '/api/basketball-standings', update: setBasketballStandings, field: 'standings' },
        { key: 'womenBasketball', url: '/api/womens-basketball-standings', update: setWomenBasketballStandings, field: 'standings' },
        { key: 'euroleague', url: '/api/euroleague-standings', update: setEuroLeagueStandings, field: 'standings' },
        { key: 'womenEuroleague', url: '/api/womens-euroleague-standings', update: setWomenEuroLeagueGroups, field: 'groups' },
        { key: 'volleyball', url: '/api/womens-volleyball-standings', update: setVolleyballStandings, field: 'standings' },
        { key: 'cev', url: '/api/cev-womens-volleyball-standings', update: setCevStandings, field: 'standings' }
      ];

      const results = await Promise.allSettled(
        requests.map(item => fetchJson(item.url))
      );

      const errors: Record<string, string> = {};

      results.forEach((result, index) => {
        const item = requests[index];

        if (
          result.status === 'fulfilled' &&
          result.value.success &&
          Array.isArray(result.value[item.field])
        ) {
          item.update(result.value[item.field]);
        } else {
          errors[item.key] = 'Bu puan durumu şu anda yüklenemedi.';
        }
      });

      setStandingsErrors(errors);
      setStandingsLoading(false);
    }

    loadStandings();
  }, []);

  useEffect(() => {
    async function refreshStandings() {
      const requests = [
        { key: 'football', url: '/api/football-standings', update: setFootballStandings, field: 'standings' },
        { key: 'basketball', url: '/api/basketball-standings', update: setBasketballStandings, field: 'standings' },
        { key: 'womenBasketball', url: '/api/womens-basketball-standings', update: setWomenBasketballStandings, field: 'standings' },
        { key: 'euroleague', url: '/api/euroleague-standings', update: setEuroLeagueStandings, field: 'standings' },
        { key: 'womenEuroleague', url: '/api/womens-euroleague-standings', update: setWomenEuroLeagueGroups, field: 'groups' },
        { key: 'volleyball', url: '/api/womens-volleyball-standings', update: setVolleyballStandings, field: 'standings' },
        { key: 'cev', url: '/api/cev-womens-volleyball-standings', update: setCevStandings, field: 'standings' }
      ];

      const errors: Record<string, string> = {};

      await Promise.all(requests.map(async item => {
        try {
          const response = await fetch(`${item.url}?refresh=${Date.now()}`, { cache: 'no-store' });
          if (!response.ok) throw new Error();

          const data = await response.json();
          if (!data.success || !Array.isArray(data[item.field])) throw new Error();

          item.update(data[item.field]);
        } catch {
          errors[item.key] = 'Bu puan durumu yenilenemedi.';
        }
      }));

      setStandingsErrors(errors);
    }

    const interval = setInterval(refreshStandings, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const activeSportInfo = sports.find(sport => sport.id === activeSport);

  const homeWeeklyMatches = useMemo(() => {
    const current = new Date(now);
    const day = current.getDay();
    const differenceFromMonday = day === 0 ? 6 : day - 1;

    const monday = new Date(current);
    monday.setDate(current.getDate() - differenceFromMonday);
    monday.setHours(0, 0, 0, 0);

    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 7);

    const start = monday.getTime();
    const end = sunday.getTime();

    return matches
      .filter(match => {
        if (!match.date) return false;
        if (!isFenerbahce(match.home) && !isFenerbahce(match.away)) return false;

        const dayTimestamp = getMatchDayTimestamp(match);
        return dayTimestamp !== null && dayTimestamp >= start && dayTimestamp < end;
      })
      .sort((a, b) => {
        const aTime = getMatchDateTime(a) ?? getMatchDayTimestamp(a) ?? 0;
        const bTime = getMatchDateTime(b) ?? getMatchDayTimestamp(b) ?? 0;
        return aTime - bTime;
      });
  }, [matches, now]);

  const nextMatches = useMemo(() => {
    return matches
      .filter(match => {
        if (!match.date) return false;
        if (!isFenerbahce(match.home) && !isFenerbahce(match.away)) return false;
        if (match.homeScore != null || match.awayScore != null) return false;

        const kickoff = getMatchDateTime(match);
        const dayStart = getMatchDayTimestamp(match);

        if (kickoff !== null) return kickoff > now;
        return dayStart !== null && dayStart + 86400000 > now;
      })
      .sort((a, b) => {
        const aTime = getMatchDateTime(a) ?? getMatchDayTimestamp(a) ?? 0;
        const bTime = getMatchDateTime(b) ?? getMatchDayTimestamp(b) ?? 0;
        return aTime - bTime;
      })
      .slice(0, 3);
  }, [matches, now]);

  const sportMatches = useMemo(() => {
    if (!activeSportInfo) return [];

    return matches
      .filter(match => match.sport === activeSportInfo.short && match.date)
      .filter(match => {
        const date = new Date(`${match.date!.slice(0, 10)}T12:00:00+03:00`);
        return date.getMonth() === month && date.getFullYear() === year;
      })
      .sort((a, b) => new Date(a.date!).getTime() - new Date(b.date!).getTime());
  }, [matches, activeSportInfo, month, year]);

  const branchStats = useMemo(() => {
    if (!activeSportInfo) return null;

    const branchMatches = matches.filter(match => match.sport === activeSportInfo.short);

    const monthly = months.map((monthName, monthIndex) => {
      const stats = { month: monthName, wins: 0, draws: 0, losses: 0 };

      branchMatches.forEach(match => {
        if (!match.date) return;

        const date = new Date(`${match.date.slice(0, 10)}T12:00:00+03:00`);

        if (
          Number.isNaN(date.getTime()) ||
          date.getFullYear() !== statsYear ||
          date.getMonth() !== monthIndex
        ) return;

        const result = getFenerbahceResult(match);
        if (result?.type === 'win') stats.wins++;
        if (result?.type === 'draw') stats.draws++;
        if (result?.type === 'loss') stats.losses++;
      });

      return stats;
    });

    const total = monthly.reduce(
      (sum, item) => ({
        wins: sum.wins + item.wins,
        draws: sum.draws + item.draws,
        losses: sum.losses + item.losses
      }),
      { wins: 0, draws: 0, losses: 0 }
    );

    const countedMatches = branchMatches.filter(match => {
      if (!match.date) return false;
      const date = new Date(`${match.date.slice(0, 10)}T12:00:00+03:00`);
      return date.getFullYear() === statsYear && getFenerbahceResult(match) !== null;
    });

    return { monthly, total, countedMatches };
  }, [matches, activeSportInfo, statsYear]);

  const trophies = useMemo(
    () => activeSportInfo ? getAutomaticTrophies(matches, activeSportInfo) : [],
    [matches, activeSportInfo]
  );

  function changeMonth(direction: number) {
    const date = new Date(year, month + direction, 1);
    setMonth(date.getMonth());
    setYear(date.getFullYear());
  }

  function goToSport(id: SportId) {
    setActiveSport(id);
    setMonth(new Date().getMonth());
    setYear(new Date().getFullYear());
    setStatsYear(new Date().getFullYear());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderFixtures() {
    return (
      <section className="content-panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">SEZON TAKVİMİ</span>
            <h2>Maç fikstürü</h2>
            <p>Karşılaşmalar ve maç sonuçları.</p>
          </div>
          <div className="month-picker">
            <button onClick={() => changeMonth(-1)}>‹</button>
            <strong>{months[month]} {year}</strong>
            <button onClick={() => changeMonth(1)}>›</button>
          </div>
        </div>

        {matchError && <div className="notice">{matchError}</div>}

        {loading ? (
          <div className="empty-state">Fikstürler yükleniyor...</div>
        ) : sportMatches.length === 0 ? (
          <div className="empty-state">Bu ay için açıklanmış maç bulunamadı.</div>
        ) : (
          <div className="fixture-list">
            {sportMatches.map(match => (
              <MatchCard key={matchKey(match)} match={match} />
            ))}
          </div>
        )}
      </section>
    );
  }

  function renderStats() {
    if (!branchStats || !activeSportInfo) return null;

    return (
      <section className="content-panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">BRANŞ PERFORMANSI</span>
            <h2>Aylık maç istatistikleri</h2>
            <p>{activeSportInfo.name} galibiyet, beraberlik ve mağlubiyet sayıları.</p>
          </div>
          <div className="month-picker">
            <button onClick={() => setStatsYear(value => value - 1)}>‹</button>
            <strong>{statsYear}</strong>
            <button onClick={() => setStatsYear(value => value + 1)}>›</button>
          </div>
        </div>

        <div className="stats-summary">
          <div className="stats-summary-card win">
            <strong>{branchStats.total.wins}</strong><span>GALİBİYET</span>
          </div>
          <div className="stats-summary-card draw">
            <strong>{branchStats.total.draws}</strong><span>BERABERLİK</span>
          </div>
          <div className="stats-summary-card loss">
            <strong>{branchStats.total.losses}</strong><span>MAĞLUBİYET</span>
          </div>
        </div>

        <div className="stats-table-wrap">
          <table className="stats-table">
            <thead>
              <tr><th>AY</th><th>GALİBİYET</th><th>BERABERLİK</th><th>MAĞLUBİYET</th></tr>
            </thead>
            <tbody>
              {branchStats.monthly.map(item => (
                <tr key={item.month}>
                  <td>{item.month}</td>
                  <td className="win-cell">{item.wins}</td>
                  <td className="draw-cell">{item.draws}</td>
                  <td className="loss-cell">{item.losses}</td>
                </tr>
              ))}
              <tr className="total-row">
                <td>TOPLAM</td>
                <td className="win-cell">{branchStats.total.wins}</td>
                <td className="draw-cell">{branchStats.total.draws}</td>
                <td className="loss-cell">{branchStats.total.losses}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="stats-footnote">
          {statsYear} yılında sonucu bulunan {branchStats.countedMatches.length} Fenerbahçe maçı sayıldı.
        </div>
      </section>
    );
  }

  function renderTrophies() {
    return (
      <section className="content-panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">2026 / 2027 SEZONU</span>
            <h2>Kazanılan kupalar</h2>
            <p>Bu branşta fikstürlerden otomatik tespit edilen final galibiyetleri.</p>
          </div>
          <span className="trophy-count">{trophies.length} KUPA</span>
        </div>

        {loading ? (
          <div className="empty-state">Kupa bilgileri yükleniyor...</div>
        ) : trophies.length === 0 ? (
          <div className="empty-state">
            Bu sezon fikstür verilerinde tespit edilmiş bir final galibiyeti bulunmuyor.
          </div>
        ) : (
          <div className="trophy-grid">
            {trophies.map((trophy, index) => (
              <article className="trophy-card" key={`${trophy.name}-${index}`}>
                <div className="trophy-icon">{trophy.icon}</div>
                <span className="trophy-sport">{trophy.sport.toLocaleUpperCase('tr-TR')}</span>
                <strong>{trophy.name}</strong>
                <span className="trophy-season">{trophy.season}</span>
              </article>
            ))}
          </div>
        )}
      </section>
    );
  }

  function renderFootball() {
    return (
      <>
        {renderFixtures()}
        {renderStats()}
        <section className="content-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">TRENDYOL SÜPER LİG</span>
              <h2>Süper Lig puan durumu</h2>
              <p>Güncel lig sıralaması.</p>
            </div>
            <span className="season-tag">2026 / 2027</span>
          </div>
          <Table data={footballStandings} type="football" loading={standingsLoading} error={standingsErrors.football || ''} />
        </section>
        {renderTrophies()}
      </>
    );
  }

  function renderBasketball() {
    return (
      <>
        {renderFixtures()}
        {renderStats()}
        <section className="content-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">TÜRKİYE SİGORTA BASKETBOL SÜPER LİGİ</span>
              <h2>Basketbol Süper Ligi</h2>
              <p>Erkek basketbol lig sıralaması.</p>
            </div>
            <span className="season-tag">2026 / 2027</span>
          </div>
          <Table data={basketballStandings} loading={standingsLoading} error={standingsErrors.basketball || ''} />
        </section>

        <section className="content-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">TURKISH AIRLINES EUROLEAGUE</span>
              <h2>EuroLeague</h2>
              <p>Avrupa'nın en büyük basketbol organizasyonu.</p>
            </div>
            <span className="season-tag">2026 / 2027</span>
          </div>
          <EuroLeagueTable data={euroLeagueStandings} loading={standingsLoading} error={standingsErrors.euroleague || ''} />
        </section>
        {renderTrophies()}
      </>
    );
  }

  function renderWomenBasketball() {
    return (
      <>
        {renderFixtures()}
        {renderStats()}
        <section className="content-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">KADINLAR BASKETBOL SÜPER LİGİ</span>
              <h2>Kadınlar Basketbol Süper Ligi</h2>
              <p>Kadın basketbol lig sıralaması.</p>
            </div>
            <span className="season-tag">2026 / 2027</span>
          </div>
          <Table data={womenBasketballStandings} loading={standingsLoading} error={standingsErrors.womenBasketball || ''} />
        </section>

        <section className="content-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">EUROLEAGUE WOMEN</span>
              <h2>Kadınlar EuroLeague</h2>
              <p>Avrupa kupası grup sıralamaları.</p>
            </div>
            <span className="season-tag">2026 / 2027</span>
          </div>

          {standingsLoading ? (
            <div className="empty-state">Grup sıralamaları yükleniyor...</div>
          ) : standingsErrors.womenEuroleague ? (
            <div className="empty-state">{standingsErrors.womenEuroleague}</div>
          ) : womenEuroLeagueGroups.length === 0 ? (
            <div className="empty-state">Grup sıralaması bulunamadı.</div>
          ) : (
            <div className="group-list">
              {womenEuroLeagueGroups.map((group: any) => (
                <div className="group-block" key={group.name}>
                  <h3>{group.name.toLocaleUpperCase('tr-TR')}</h3>
                  <Table data={group.standings || []} loading={false} error="" />
                </div>
              ))}
            </div>
          )}
        </section>
        {renderTrophies()}
      </>
    );
  }

  function renderVolleyball() {
    return (
      <>
        {renderFixtures()}
        {renderStats()}
        <section className="content-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">VODAFONE SULTANLAR LİGİ</span>
              <h2>Sultanlar Ligi</h2>
              <p>Kadın voleybol lig sıralaması.</p>
            </div>
            <span className="season-tag">2026 / 2027</span>
          </div>
          <Table data={volleyballStandings} type="volleyball" loading={standingsLoading} error={standingsErrors.volleyball || ''} />
        </section>

        <section className="content-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">CEV WOMEN'S CHAMPIONS LEAGUE</span>
              <h2>CEV Şampiyonlar Ligi</h2>
              <p>Avrupa kupası grup sıralaması.</p>
            </div>
            <span className="season-tag">2026 / 2027</span>
          </div>
          <Table data={cevStandings} type="volleyball" loading={standingsLoading} error={standingsErrors.cev || ''} />
        </section>
        {renderTrophies()}
      </>
    );
  }

  return (
    <main className="site-shell">
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800;900&family=Manrope:wght@400;500;600;700;800&display=swap');

        :root {
          --navy: #071426;
          --panel: #10243d;
          --yellow: #ffd447;
          --white: #f5f7fb;
          --muted: #91a0b4;
          --line: rgba(255,255,255,.09);
        }

        * { box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        body {
          margin: 0;
          background: var(--navy);
          color: var(--white);
          font-family: 'DM Sans', sans-serif;
        }
        button { font: inherit; cursor: pointer; }

        .site-shell {
          width: 100%;
          min-height: 100vh;
          overflow: hidden;
          background: radial-gradient(ellipse at 50% -15%, rgba(35,82,137,.24), transparent 50%), var(--navy);
        }

        .topbar {
          min-height: 78px;
          padding: 0 max(calc((100% - 1240px) / 2), 5%);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          border-bottom: 1px solid var(--line);
          background: rgba(7,20,38,.92);
          position: sticky;
          top: 0;
          z-index: 20;
          backdrop-filter: blur(16px);
        }
        .brand { display: flex; align-items: center; gap: 13px; text-decoration: none; color: var(--white); flex-shrink: 0; }
        .crest {
          width: 43px; height: 43px; display: grid; place-items: center;
          border: 2px solid var(--yellow); border-radius: 50%;
          color: var(--yellow); font-weight: 900; font-size: 13px; letter-spacing: -1px;
        }
        .brand-name { font-family: 'Manrope', sans-serif; font-weight: 900; font-size: 18px; letter-spacing: -.8px; }
        .brand-name span { color: var(--yellow); }
        .brand-sub { display: block; color: var(--muted); font-size: 9px; letter-spacing: 2px; margin-top: 2px; }

        .main-nav {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
          margin-left: auto;
          margin-right: 12px;
          min-width: 0;
        }
        .main-nav button {
          padding: 10px 9px;
          border: 1px solid transparent;
          border-radius: 7px;
          background: transparent;
          color: #aab8ca;
          font-size: 10px;
          font-weight: 900;
          white-space: nowrap;
          transition: .2s;
        }
        .main-nav button:hover,
        .main-nav button.active {
          color: var(--yellow);
          background: rgba(255,212,71,.09);
          border-color: rgba(255,212,71,.2);
        }

        .topbar-right { display: flex; align-items: center; gap: 20px; flex-shrink: 0; }
        .platform-label { color: var(--muted); font-size: 11px; font-weight: 800; letter-spacing: 1.5px; }
        .platform-label i {
          display: inline-block; width: 7px; height: 7px; background: #38d996;
          border-radius: 50%; margin-right: 8px; box-shadow: 0 0 12px #38d996;
        }
        .squad-link {
          color: var(--navy); background: var(--yellow); padding: 11px 16px;
          border-radius: 8px; font-weight: 900; font-size: 12px; text-decoration: none; transition: .2s;
        }
        .squad-link:hover { background: white; transform: translateY(-2px); }

        .hero { max-width: 1240px; margin: auto; padding: 65px 24px 35px; position: relative; }
        .hero::after {
          content: '1907'; position: absolute; right: 7%; top: 5px;
          font-family: 'Manrope', sans-serif; font-size: clamp(100px, 20vw, 240px);
          font-weight: 900; color: rgba(255,255,255,.025); pointer-events: none;
        }
        .eyebrow { color: var(--yellow); font-size: 10px; font-weight: 900; letter-spacing: 2px; }
        .hero h1 {
          margin: 14px 0 10px; font-family: 'Manrope', sans-serif;
          font-size: clamp(42px, 7vw, 76px); line-height: 1.04; letter-spacing: -4px; font-weight: 900;
        }
        .hero h1 span { color: var(--yellow); }
        .hero p { color: #aab8ca; font-size: 15px; margin: 0; }
        .hero-bottom { display: flex; align-items: center; gap: 34px; margin-top: 25px; }
        .hero-stat strong {
          display: block; font-family: 'Manrope', sans-serif;
          font-size: 24px; font-weight: 900; color: var(--yellow);
        }
        .hero-stat small {
          display: block; color: var(--muted); font-size: 9px; font-weight: 800;
          letter-spacing: 1.4px; margin-top: 3px;
        }

        .main-container { max-width: 1240px; margin: auto; padding: 0 24px 60px; }
        .content-panel {
          background: var(--panel); border: 1px solid var(--line);
          border-radius: 15px; padding: 25px; margin-bottom: 20px; min-width: 0;
        }
        .panel-heading {
          display: flex; align-items: center; justify-content: space-between;
          gap: 15px; margin-bottom: 22px;
        }
        .panel-heading h2 {
          font-family: 'Manrope', sans-serif; font-size: 23px;
          font-weight: 900; letter-spacing: -.8px; margin: 7px 0 4px;
        }
        .panel-heading p { color: var(--muted); font-size: 12px; margin: 0; }
        .season-tag {
          background: rgba(255,212,71,.09); border: 1px solid rgba(255,212,71,.2);
          color: var(--yellow); padding: 8px 11px; border-radius: 7px;
          font-size: 10px; font-weight: 900; white-space: nowrap;
        }
        .month-picker { display: flex; align-items: center; gap: 12px; color: var(--yellow); white-space: nowrap; }
        .month-picker strong { font-size: 11px; min-width: 105px; text-align: center; }
        .month-picker button {
          width: 30px; height: 30px; border: 1px solid var(--line);
          border-radius: 7px; background: rgba(255,255,255,.05); color: white; font-size: 20px;
        }
        .month-picker button:hover { color: var(--yellow); border-color: var(--yellow); }

        .fixture-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
        .match-card {
          background: rgba(255,255,255,.035); border: 1px solid var(--line);
          border-radius: 11px; padding: 16px; min-width: 0; transition: .2s;
        }
        .match-card:hover { border-color: rgba(255,212,71,.35); background: rgba(255,255,255,.055); }
        .match-card-top, .match-card-bottom {
          display: flex; align-items: center; justify-content: space-between; gap: 10px;
        }
        .competition {
          color: var(--yellow); font-size: 9px; font-weight: 900;
          letter-spacing: .8px; overflow: hidden; text-overflow: ellipsis;
        }
        .match-status { color: #aab8ca; font-size: 8px; font-weight: 900; white-space: nowrap; }
        .match-teams {
          display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
          align-items: center; gap: 12px; margin: 20px 0;
        }
        .match-team { min-width: 0; text-align: center; }
        .match-team strong { font-size: 13px; line-height: 1.4; overflow-wrap: anywhere; }
        .match-score { color: var(--yellow); font-size: 16px; font-weight: 900; white-space: nowrap; }
        .match-card-bottom {
          border-top: 1px solid var(--line); padding-top: 12px;
          color: var(--muted); font-size: 10px; flex-wrap: wrap;
        }

        .result-badge {
          display: inline-flex; align-items: center; justify-content: center;
          padding: 6px 9px; border-radius: 6px; font-size: 8px;
          font-weight: 900; letter-spacing: .6px; white-space: nowrap;
        }
        .result-badge.win { color: #55e0a4; background: rgba(48,205,137,.13); }
        .result-badge.draw { color: var(--yellow); background: rgba(255,212,71,.12); }
        .result-badge.loss { color: #ff7373; background: rgba(255,83,83,.12); }
        .score-win { color: #55e0a4; }
        .score-draw { color: var(--yellow); }
        .score-loss { color: #ff7373; }

        .home-weekly-section { margin-bottom: 20px; }
        .home-weekly-section .content-panel { margin-bottom: 20px; }
        .weekly-label {
          display: inline-flex; align-items: center; gap: 7px;
          color: var(--yellow); font-size: 10px; font-weight: 900; letter-spacing: 1px;
        }
        .weekly-label::before {
          content: ''; width: 7px; height: 7px; border-radius: 50%;
          background: #38d996; box-shadow: 0 0 10px #38d996;
        }

        .countdown-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 12px;
        }
        .countdown-card {
          min-width: 0; padding: 18px;
          border-radius: 11px;
          border: 1px solid rgba(255,212,71,.2);
          background: linear-gradient(145deg, rgba(255,212,71,.09), rgba(255,255,255,.025));
        }
        .countdown-number {
          display: block; color: var(--yellow); font-size: 10px;
          font-weight: 900; letter-spacing: 1px; margin-bottom: 12px;
        }
        .countdown-teams {
          display: flex; align-items: center; justify-content: space-between;
          gap: 8px; font-size: 12px; font-weight: 900; min-height: 34px;
        }
        .countdown-teams span { min-width: 0; overflow-wrap: anywhere; }
        .countdown-vs { color: var(--yellow); flex: 0 0 auto; }
        .countdown-time {
          margin-top: 14px; padding-top: 12px;
          border-top: 1px solid var(--line);
          color: var(--yellow); font-size: 15px; font-weight: 900;
          font-family: 'Manrope', sans-serif;
        }
        .countdown-date { color: var(--muted); font-size: 10px; margin-top: 6px; }
        .countdown-empty {
          padding: 20px; text-align: center; color: var(--muted);
          background: rgba(255,255,255,.035); border: 1px solid var(--line);
          border-radius: 10px; font-size: 12px;
        }

        .table-wrap {
          width: 100%; max-width: 820px; margin: 0 auto;
          overflow-x: auto; border: 1px solid var(--line); border-radius: 10px;
        }
        table {
          width: 100%; border-collapse: collapse; min-width: 470px;
          table-layout: auto; text-align: left;
        }
        thead { background: rgba(255,255,255,.045); }
        th {
          padding: 10px 9px; color: var(--muted); font-size: 9px;
          font-weight: 900; letter-spacing: .7px; white-space: nowrap;
        }
        td {
          padding: 9px; border-top: 1px solid rgba(255,255,255,.055);
          color: #cbd4e0; font-size: 11px; white-space: nowrap;
        }
        tbody tr:hover { background: rgba(255,255,255,.035); }
        tbody tr.fener-row { background: rgba(255,212,71,.105); }
        .position-number {
          display: inline-grid; place-items: center; width: 22px; height: 22px;
          border-radius: 6px; background: rgba(255,255,255,.055); font-weight: 800;
        }
        .highlight-number { color: var(--navy); background: var(--yellow); }
        .team-name { color: #dce4ef; font-weight: 700; }
        .fener-row .team-name { color: var(--yellow); }
        .points-cell { color: var(--yellow); font-weight: 900; }

        .stats-summary {
          display: grid; grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 12px; margin-bottom: 20px;
        }
        .stats-summary-card {
          padding: 17px; border-radius: 10px; text-align: center;
          background: rgba(255,255,255,.035); border: 1px solid var(--line);
        }
        .stats-summary-card strong {
          display: block; font-size: 28px; font-weight: 900; font-family: 'Manrope', sans-serif;
        }
        .stats-summary-card span {
          display: block; margin-top: 5px; font-size: 9px; font-weight: 900; letter-spacing: 1px;
        }
        .stats-summary-card.win strong, .stats-summary-card.win span { color: #55e0a4; }
        .stats-summary-card.draw strong, .stats-summary-card.draw span { color: var(--yellow); }
        .stats-summary-card.loss strong, .stats-summary-card.loss span { color: #ff7373; }

        .stats-table-wrap {
          width: 100%; max-width: 700px; margin: 0 auto;
          overflow-x: auto; border: 1px solid var(--line); border-radius: 10px;
        }
        .stats-table { width: 100%; min-width: 390px; border-collapse: collapse; }
        .stats-table th, .stats-table td {
          padding: 10px 12px; border-bottom: 1px solid var(--line);
          text-align: center; font-size: 10px;
        }
        .stats-table th {
          color: var(--muted); font-size: 9px; letter-spacing: .7px;
          background: rgba(255,255,255,.035);
        }
        .stats-table th:first-child, .stats-table td:first-child { text-align: left; }
        .stats-table tr:last-child td { border-bottom: 0; }
        .stats-table td:first-child { color: white; font-weight: 900; }
        .stats-table .win-cell { color: #55e0a4; font-weight: 900; }
        .stats-table .draw-cell { color: var(--yellow); font-weight: 900; }
        .stats-table .loss-cell { color: #ff7373; font-weight: 900; }
        .stats-table .total-row { background: rgba(255,212,71,.08); }
        .stats-footnote {
          max-width: 700px; margin: 12px auto 0;
          color: var(--muted); font-size: 10px; text-align: right;
        }

        .trophy-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 13px; }
        .trophy-card {
          position: relative; overflow: hidden; min-width: 0; padding: 20px;
          border-radius: 11px; background: linear-gradient(145deg, #172f4b, #0d1e33);
          border: 1px solid rgba(255,212,71,.18); transition: .2s;
        }
        .trophy-card:hover { transform: translateY(-3px); border-color: var(--yellow); }
        .trophy-icon { font-size: 27px; margin-bottom: 14px; }
        .trophy-sport {
          display: block; color: var(--yellow); font-size: 9px; font-weight: 900;
          letter-spacing: 1px; margin-bottom: 7px;
        }
        .trophy-card strong { display: block; font-size: 14px; line-height: 1.4; }
        .trophy-season { display: inline-block; margin-top: 12px; color: var(--muted); font-size: 10px; }
        .trophy-count {
          color: var(--yellow); background: rgba(255,212,71,.09);
          border: 1px solid rgba(255,212,71,.2); padding: 8px 11px;
          border-radius: 7px; font-size: 10px; font-weight: 900; white-space: nowrap;
        }

        .home-sport-grid {
          display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px; max-width: 950px; margin: 0 auto 40px;
        }
        .home-sport-card {
          display: flex; flex-direction: column; align-items: flex-start;
          min-height: 190px; background: linear-gradient(145deg, #142c49, #0d1e33);
          border: 1px solid var(--line); border-radius: 15px; padding: 25px;
          cursor: pointer; text-align: left; color: white; transition: .2s;
        }
        .home-sport-card:hover {
          transform: translateY(-4px); border-color: var(--yellow);
          background: linear-gradient(145deg, #1b385a, #10243d);
        }
        .home-sport-card .sport-icon { font-size: 35px; margin-bottom: 17px; }
        .home-sport-card strong {
          display: block; font-family: 'Manrope', sans-serif;
          font-size: 21px; font-weight: 900;
        }
        .home-sport-card small { display: block; color: var(--muted); margin-top: 7px; font-size: 11px; }
        .home-sport-card .go-label {
          display: block; margin-top: auto; padding-top: 22px;
          color: var(--yellow); font-size: 10px; font-weight: 900; letter-spacing: 1px;
        }

        .sport-navigation {
          display: grid; grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px; margin-bottom: 20px;
        }
        .sport-button {
          display: flex; flex-direction: column; align-items: flex-start; gap: 7px;
          padding: 14px; background: var(--panel); color: white;
          border: 1px solid var(--line); border-radius: 11px; text-align: left;
        }
        .sport-button:hover { border-color: var(--yellow); }
        .sport-button .sport-icon { font-size: 20px; }
        .sport-button strong { font-size: 11px; }
        .sport-button small { color: var(--muted); font-size: 9px; }

        .back-button {
          display: inline-flex; align-items: center; gap: 8px;
          color: var(--yellow); background: transparent;
          border: 1px solid rgba(255,212,71,.3);
          border-radius: 8px; padding: 9px 13px;
          font-size: 11px; font-weight: 900; margin-bottom: 17px;
        }
        .back-button:hover { background: rgba(255,212,71,.08); }

        .branch-heading {
          display: flex; align-items: center; gap: 17px;
          padding: 23px; background: linear-gradient(110deg, #132e4c, #0c1e34);
          border: 1px solid var(--line); border-radius: 15px; margin-bottom: 20px;
        }
        .branch-heading-icon { font-size: 42px; }
        .branch-heading h2 {
          margin: 5px 0; font-family: 'Manrope', sans-serif;
          font-size: 25px; font-weight: 900;
        }
        .branch-heading p { margin: 0; color: var(--muted); font-size: 11px; }

        .empty-state, .notice {
          padding: 22px; border-radius: 9px; background: rgba(255,255,255,.035);
          border: 1px solid var(--line); color: var(--muted); text-align: center; font-size: 12px;
        }
        .notice {
          margin-bottom: 15px; text-align: left;
          border-color: rgba(255,212,71,.15);
        }
        .group-list { display: grid; gap: 20px; }
        .group-block h3 { color: var(--yellow); font-size: 12px; letter-spacing: 1px; margin: 0 0 10px; }

        .footer {
          border-top: 1px solid var(--line); padding: 27px 20px;
          text-align: center; color: var(--muted); font-size: 10px; letter-spacing: .5px;
        }
        .footer strong { color: var(--yellow); }

        @media (max-width: 1100px) {
          .topbar { padding-left: 20px; padding-right: 20px; }
          .main-nav { gap: 2px; margin-right: 5px; }
          .main-nav button { padding: 9px 6px; font-size: 9px; }
          .platform-label { display: none; }
        }

        @media (max-width: 760px) {
          .topbar {
            height: auto;
            min-height: 68px;
            flex-wrap: wrap;
            padding: 10px 14px 7px;
            gap: 8px;
          }
          .brand { order: 1; }
          .topbar-right { order: 2; margin-left: auto; }
          .main-nav {
            order: 3;
            width: 100%;
            margin: 0;
            padding: 7px 0 3px;
            overflow-x: auto;
            justify-content: flex-start;
            scrollbar-width: none;
          }
          .main-nav::-webkit-scrollbar { display: none; }
          .main-nav button {
            flex-shrink: 0;
            padding: 10px 11px;
            font-size: 10px;
          }
          .topbar .platform-label { display: none; }
          .brand-name { font-size: 15px; }
          .crest { width: 38px; height: 38px; }
          .squad-link { padding: 9px 11px; font-size: 10px; }
          .hero { padding: 45px 20px 28px; }
          .hero h1 { letter-spacing: -2px; }
          .hero p { font-size: 13px; }
          .hero-bottom { gap: 23px; }
          .main-container { padding: 0 14px 40px; }
          .content-panel { padding: 16px; }
          .panel-heading { align-items: flex-start; flex-direction: column; }
          .panel-heading h2 { font-size: 20px; }
          .fixture-list { grid-template-columns: 1fr; }
          .month-picker { align-self: stretch; justify-content: space-between; }
          .home-sport-grid { grid-template-columns: 1fr; }
          .home-sport-card { min-height: 165px; }
          .stats-summary { gap: 7px; }
          .stats-summary-card { padding: 12px 5px; }
          .stats-summary-card strong { font-size: 23px; }
          .stats-summary-card span { font-size: 8px; }
          .trophy-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .trophy-card { padding: 14px; }
          .sport-navigation { grid-template-columns: 1fr 1fr; }
          .branch-heading { padding: 17px; }
          .branch-heading h2 { font-size: 20px; }
          .branch-heading-icon { font-size: 32px; }
          .table-wrap { max-width: 100%; }
          .countdown-grid { grid-template-columns: 1fr; }
        }

        @media (max-width: 420px) {
          .trophy-grid { grid-template-columns: 1fr; }
          .sport-navigation { grid-template-columns: 1fr; }
          .brand { gap: 8px; }
          .brand-sub { font-size: 8px; letter-spacing: 1.5px; }
          .squad-link { padding: 8px 9px; font-size: 9px; }
        }
      `}</style>

      <header className="topbar">
        <a href="/" className="brand" onClick={event => {
          event.preventDefault();
          goToSport('home');
        }}>
          <div className="crest">1907</div>
          <div>
            <div className="brand-name">HAYATIMIZ <span>FENER</span></div>
            <small className="brand-sub">TEK RENK • TEK YÜREK</small>
          </div>
        </a>

        <nav className="main-nav">
          <button
            className={activeSport === 'home' ? 'active' : ''}
            onClick={() => goToSport('home')}
          >
            ANA SAYFA
          </button>

          {sports.map(sport => (
            <button
              key={sport.id}
              className={activeSport === sport.id ? 'active' : ''}
              onClick={() => goToSport(sport.id)}
            >
              {sport.name.toLocaleUpperCase('tr-TR')}
            </button>
          ))}
        </nav>

        <div className="topbar-right">
          <span className="platform-label"><i /> TARAFTAR PLATFORMU</span>
          <a href="/kadro" className="squad-link">KADRO & TAKTİK ↗</a>
        </div>
      </header>

      <section className="hero">
        <div className="eyebrow">SARI LACİVERTİN BİRLEŞTİRDİĞİ HER YERDE</div>
        <h1>Hayatımız <span>Fener.</span></h1>
        <p>Fenerbahçe'nin tüm branşları, tek platformda.</p>

        <div className="hero-bottom">
          <div className="hero-stat"><strong>04</strong><small>BRANŞ</small></div>
          <div className="hero-stat"><strong>1907</strong><small>RUHUMUZ</small></div>
          <div className="hero-stat"><strong>∞</strong><small>SEVDAMIZ</small></div>
        </div>
      </section>

      <div className="main-container">
        {activeSport === 'home' ? (
          <>
            <section className="content-panel home-weekly-section">
              <div className="panel-heading">
                <div>
                  <span className="eyebrow">BU HAFTA</span>
                  <h2>Haftanın Fikstürü</h2>
                  <p>Fenerbahçe'nin bu hafta oynayacağı ve oynadığı karşılaşmalar.</p>
                </div>
                <span className="weekly-label">HAFTALIK TAKVİM</span>
              </div>

              {matchError && <div className="notice">{matchError}</div>}

              {loading ? (
                <div className="empty-state">Haftanın fikstürü yükleniyor...</div>
              ) : homeWeeklyMatches.length === 0 ? (
                <div className="empty-state">Bu hafta için açıklanmış Fenerbahçe maçı bulunamadı.</div>
              ) : (
                <div className="fixture-list">
                  {homeWeeklyMatches.map(match => (
                    <MatchCard key={matchKey(match)} match={match} />
                  ))}
                </div>
              )}
            </section>

            <section className="content-panel">
              <div className="panel-heading">
                <div>
                  <span className="eyebrow">GERİ SAYIM</span>
                  <h2>Yaklaşan 3 Maç</h2>
                  <p>Fenerbahçe'nin sıradaki üç karşılaşmasına kalan süre.</p>
                </div>
                <span className="season-tag">CANLI SAYAÇ</span>
              </div>

              {loading ? (
                <div className="empty-state">Maç bilgileri yükleniyor...</div>
              ) : nextMatches.length === 0 ? (
                <div className="countdown-empty">Yaklaşan maç bilgisi bulunamadı.</div>
              ) : (
                <div className="countdown-grid">
                  {nextMatches.map((match, index) => {
                    const date = match.date
                      ? new Date(`${match.date.slice(0, 10)}T12:00:00+03:00`)
                      : null;

                    return (
                      <article className="countdown-card" key={matchKey(match)}>
                        <span className="countdown-number">SIRADAKİ {index + 1}. MAÇ</span>
                        <div className="competition">{match.competition}</div>
                        <div className="countdown-teams">
                          <span>{teamName(match.home)}</span>
                          <span className="countdown-vs">VS</span>
                          <span>{teamName(match.away)}</span>
                        </div>
                        <div className="countdown-time">{formatCountdown(match, now)}</div>
                        <div className="countdown-date">
                          {date && !Number.isNaN(date.getTime())
                            ? date.toLocaleDateString('tr-TR', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                                timeZone: 'Europe/Istanbul'
                              })
                            : 'Tarih açıklanmadı'}
                          {' • '}{formatMatchTime(match)}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            <div className="home-sport-grid">
              {sports.map(sport => (
                <button
                  className="home-sport-card"
                  key={sport.id}
                  onClick={() => goToSport(sport.id)}
                >
                  <span className="sport-icon">{sport.icon}</span>
                  <strong>{sport.name}</strong>
                  <small>{sport.description}</small>
                  <span className="go-label">BRANŞI GÖRÜNTÜLE ↗</span>
                </button>
              ))}
            </div>
          </>
        ) : activeSportInfo ? (
          <>
            <button className="back-button" onClick={() => goToSport('home')}>
              ← TÜM BRANŞLAR
            </button>

            <nav className="sport-navigation">
              {sports.filter(sport => sport.id !== activeSport).map(sport => (
                <button
                  key={sport.id}
                  className="sport-button"
                  onClick={() => goToSport(sport.id)}
                >
                  <span className="sport-icon">{sport.icon}</span>
                  <strong>{sport.name}</strong>
                  <small>Branşı görüntüle</small>
                </button>
              ))}
            </nav>

            <div className="branch-heading">
              <span className="branch-heading-icon">{activeSportInfo.icon}</span>
              <div>
                <span className="eyebrow">FENERBAHÇE SPOR KULÜBÜ</span>
                <h2>{activeSportInfo.name}</h2>
                <p>{activeSportInfo.description}</p>
              </div>
            </div>

            {activeSport === 'football' && renderFootball()}
            {activeSport === 'basketball' && renderBasketball()}
            {activeSport === 'womenBasketball' && renderWomenBasketball()}
            {activeSport === 'volleyball' && renderVolleyball()}
          </>
        ) : null}
      </div>

      <footer className="footer">
        <strong>HAYATIMIZ FENER</strong> • Bağımsız taraftar projesidir.
        <br />
        Fenerbahçe Spor Kulübü'nün resmî sitesi değildir.
      </footer>
    </main>
  );
}
