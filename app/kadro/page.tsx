
'use client';

import { useEffect, useState } from 'react';

type Sport = 'football' | 'basketball' | 'womenBasketball' | 'volleyball';

type Player = {
  id: number;
  name: string;
  number: number;
  position: string;
  x: number;
  y: number;
  color: string;
  onCourt: boolean;
  transferNeeded: boolean;
};

type RosterPlayer = {
  name: string;
  number: number;
  position: string;
};

type Tactic = {
  id: number;
  name: string;
  sport: Sport;
  players: Player[];
  formation: string;
  courtColor: string;
  playerSize: number;
  gridEnabled: boolean;
  snapEnabled: boolean;
};

const STATE_KEY = 'hayatimiz-fener-kadro-state-v2';
const TACTICS_KEY = 'hayatimiz-fener-saved-tactics-v2';

const sports: { id: Sport; label: string }[] = [
  { id: 'football', label: 'Futbol' },
  { id: 'basketball', label: 'Erkek Basketbol' },
  { id: 'womenBasketball', label: 'Kadın Basketbol' },
  { id: 'volleyball', label: 'Kadın Voleybol' },
];

const positions: Record<Sport, string[]> = {
  football: [
    'Kaleci', 'Stoper', 'Sağ Bek', 'Sol Bek', 'Ön Libero',
    'Merkez Orta Saha', 'On Numara', 'Sağ Kanat',
    'Sol Kanat', 'Santrfor',
  ],
  basketball: [
    'Oyun Kurucu', 'Şutör Gard', 'Kısa Forvet', 'Uzun Forvet', 'Pivot',
  ],
  womenBasketball: [
    'Oyun Kurucu', 'Şutör Gard', 'Kısa Forvet', 'Uzun Forvet', 'Pivot',
  ],
  volleyball: [
    'Pasör', 'Pasör Çaprazı', 'Smaçör', 'Orta Oyuncu', 'Libero',
  ],
};

const formations: Record<Sport, string[]> = {
  football: ['4-3-3', '4-2-3-1', '4-4-2', '3-5-2', '3-4-3'],
  basketball: ['İlk Beş', 'Hücum Düzeni', 'Savunma Düzeni'],
  womenBasketball: ['İlk Beş', 'Hücum Düzeni', 'Savunma Düzeni'],
  volleyball: ['4-2', '5-1', '6-2'],
};

const courtColors: Record<Sport, string> = {
  football: '#176b36',
  basketball: '#bd7138',
  womenBasketball: '#bd7138',
  volleyball: '#2879a9',
};

const rosters: Record<Sport, RosterPlayer[]> = {
  football: [
    { name: 'Ederson', number: 31, position: 'Kaleci' },
    { name: 'Mert Günok', number: 34, position: 'Kaleci' },
    { name: 'Tarık Çetin', number: 13, position: 'Kaleci' },
    { name: 'Kuzey Sapaz', number: 75, position: 'Kaleci' },
    { name: 'Archie Brown', number: 3, position: 'Sol Bek' },
    { name: 'Yiğit Efe Demir', number: 14, position: 'Stoper' },
    { name: 'Nathan Aké', number: 15, position: 'Stoper' },
    { name: 'Mert Müldür', number: 18, position: 'Sağ Bek' },
    { name: 'Kojo Peprah Oppong', number: 21, position: 'Stoper' },
    { name: 'Jayden Oosterwolde', number: 24, position: 'Sol Bek' },
    { name: 'Nélson Semedo', number: 27, position: 'Sağ Bek' },
    { name: 'Milan Škriniar', number: 37, position: 'Stoper' },
    { name: 'Ognjen Mimović', number: 77, position: 'Sağ Bek' },
    { name: 'İsmail Yüksek', number: 5, position: 'Ön Libero' },
    { name: 'Matteo Guendouzi', number: 6, position: 'Merkez Orta Saha' },
    { name: 'Mert Hakan Yandaş', number: 8, position: 'Merkez Orta Saha' },
    { name: 'İrfan Kahveci', number: 17, position: 'On Numara' },
    { name: 'Bartuğ Elmaz', number: 28, position: 'Merkez Orta Saha' },
    { name: 'Abdou Aziz Fall', number: 60, position: 'Merkez Orta Saha' },
    { name: 'N’Golo Kanté', number: 91, position: 'Ön Libero' },
    { name: 'Kerem Aktürkoğlu', number: 7, position: 'Sol Kanat' },
    { name: 'Romelu Lukaku', number: 9, position: 'Santrfor' },
    { name: 'Marco Asensio', number: 10, position: 'On Numara' },
    { name: 'Mason Greenwood', number: 11, position: 'Sağ Kanat' },
    { name: 'Vedat Muriqi', number: 19, position: 'Santrfor' },
    { name: 'Levent Mercan', number: 22, position: 'Sol Bek' },
    { name: 'Dorgeles Nene', number: 45, position: 'Sağ Kanat' },
    { name: 'Oğuz Aydın', number: 70, position: 'Sağ Kanat' },
    { name: 'Çağrı Hakan Balta', number: 99, position: 'Santrfor' },
  ],
  basketball: [
    { name: 'Shane Larkin', number: 0, position: 'Oyun Kurucu' },
    { name: 'Marcus Bingham', number: 1, position: 'Pivot' },
    { name: 'Wade Baldwin IV', number: 2, position: 'Oyun Kurucu' },
    { name: 'Nicolò Melli', number: 4, position: 'Uzun Forvet' },
    { name: 'Sertaç Şanlı', number: 5, position: 'Pivot' },
    { name: 'Talen Horton-Tucker', number: 8, position: 'Şutör Gard' },
    { name: 'Johnny Juzang', number: 9, position: 'Kısa Forvet' },
    { name: 'Melih Mahmutoğlu', number: 10, position: 'Şutör Gard' },
    { name: 'Trent Forrest', number: 11, position: 'Oyun Kurucu' },
    { name: 'Braxton Key', number: 12, position: 'Uzun Forvet' },
    { name: 'Kadir Yiğit Yancı', number: 14, position: 'Şutör Gard' },
    { name: 'Onuralp Bitim', number: 17, position: 'Kısa Forvet' },
    { name: 'Will Clyburn', number: 21, position: 'Kısa Forvet' },
    { name: 'Chris Silva', number: 30, position: 'Pivot' },
    { name: 'Shavon Shields', number: 31, position: 'Kısa Forvet' },
    { name: 'Ignas Sargiunas', number: 43, position: 'Şutör Gard' },
    { name: 'Demircan Demir', number: 77, position: 'Şutör Gard' },
  ],
  womenBasketball: [
    { name: 'Julie Allemand', number: 22, position: 'Oyun Kurucu' },
    { name: 'Leïla Lacan', number: 71, position: 'Şutör Gard' },
    { name: 'Ece Erginay', number: 0, position: 'Şutör Gard' },
    { name: 'Tima Pouye', number: 32, position: 'Şutör Gard' },
    { name: 'Manolya Kurtulmuş', number: 0, position: 'Şutör Gard' },
    { name: 'Selen Baş', number: 25, position: 'Kısa Forvet' },
    { name: 'Sıla Kaplan', number: 0, position: 'Kısa Forvet' },
    { name: 'Tuana Vural', number: 13, position: 'Kısa Forvet' },
    { name: 'Laura Juškaitė', number: 2, position: 'Kısa Forvet' },
    { name: 'Nell Angloma', number: 33, position: 'Kısa Forvet' },
    { name: 'Sevgi Tonguç', number: 0, position: 'Kısa Forvet' },
    { name: 'Emma Meesseman', number: 11, position: 'Uzun Forvet' },
    { name: 'Luisa Geiselsöder', number: 15, position: 'Pivot' },
    { name: 'Zeynep Şevval Gül', number: 12, position: 'Uzun Forvet' },
    { name: 'Berfin Şahin', number: 0, position: 'Pivot' },
    { name: 'Kuanitra Hollingsworth', number: 0, position: 'Pivot' },
    { name: 'Lauren Betts', number: 51, position: 'Pivot' },
    { name: 'Aleyna Akkurt', number: 0, position: 'Şutör Gard' },
  ],
  volleyball: [
    { name: 'Gizem Örge', number: 1, position: 'Libero' },
    { name: 'Brenda Castillo', number: 5, position: 'Libero' },
    { name: 'Kübra Akman', number: 6, position: 'Orta Oyuncu' },
    { name: 'Hande Baladın', number: 7, position: 'Smaçör' },
    { name: 'Alessia Orro', number: 8, position: 'Pasör' },
    { name: 'Arina Fedorovtseva', number: 10, position: 'Smaçör' },
    { name: 'Chiaka Ogbogu', number: 11, position: 'Orta Oyuncu' },
    { name: 'Ana Cristina de Souza', number: 12, position: 'Smaçör' },
    { name: 'Eda Erdem Dündar', number: 14, position: 'Orta Oyuncu' },
    { name: 'Arelya Karasoy Koçaş', number: 15, position: 'Pasör' },
    { name: 'Saliha Şahin', number: 16, position: 'Smaçör' },
    { name: 'Beril Çoban', number: 22, position: 'Pasör' },
    { name: 'Melis Özengin', number: 23, position: 'Pasör Çaprazı' },
    { name: 'Melissa Vargas', number: 44, position: 'Pasör Çaprazı' },
    { name: 'Lal Lüleci', number: 57, position: 'Libero' },
    { name: 'Sinead Jack-Kısal', number: 88, position: 'Orta Oyuncu' },
  ],
};

function createPlayers(sport: Sport): Player[] {
  return rosters[sport].map((p, index) => ({
    id: index + 1,
    name: p.name,
    number: p.number,
    position: p.position,
    x: 50,
    y: 50,
    color: '#facc15',
    onCourt: true,
    transferNeeded: false,
  }));
}

function arrangePlayers(
  list: Player[],
  sport: Sport,
  formation: string,
  useFormation = false
): Player[] {
  const result = list.map(p => ({ ...p }));
  const active = result.filter(p => p.onCourt);

  function placeGroup(group: Player[], y: number) {
    group.forEach((p, i) => {
      p.x = ((i + 1) / (group.length + 1)) * 100;
      p.y = y;
    });
  }

  if (sport === 'football') {
    const goalkeeper = active.filter(p => p.position === 'Kaleci');
    const fieldPlayers = active.filter(p => p.position !== 'Kaleci');

    placeGroup(goalkeeper, 92);

    if (useFormation) {
      const rows = formation.split('-').map(Number);
      let index = 0;

      rows.forEach((count, rowIndex) => {
        const y = 75 - rowIndex * (50 / Math.max(1, rows.length - 1));
        placeGroup(fieldPlayers.slice(index, index + count), y);
        index += count;
      });

      placeGroup(fieldPlayers.slice(index), 12);
      return result;
    }

    const defenders = active.filter(p =>
      ['Stoper', 'Sağ Bek', 'Sol Bek'].includes(p.position)
    );
    const midfielders = active.filter(p =>
      ['Ön Libero', 'Merkez Orta Saha', 'On Numara'].includes(p.position)
    );
    const attackers = active.filter(p =>
      ['Sağ Kanat', 'Sol Kanat', 'Santrfor'].includes(p.position)
    );
    const others = active.filter(p =>
      ![...defenders, ...midfielders, ...attackers, ...goalkeeper]
        .some(item => item.id === p.id)
    );

    placeGroup(defenders, 70);
    placeGroup(midfielders, 49);
    placeGroup(attackers, 25);
    placeGroup(others, 12);
  }

  if (sport === 'basketball' || sport === 'womenBasketball') {
    const rows: Record<string, number> = {
      'Oyun Kurucu': 17,
      'Şutör Gard': 35,
      'Kısa Forvet': 50,
      'Uzun Forvet': 67,
      'Pivot': 82,
    };

    Object.entries(rows).forEach(([position, y]) => {
      placeGroup(active.filter(p => p.position === position), y);
    });
  }

  if (sport === 'volleyball') {
    const rows: Record<string, number> = {
      'Pasör': 70,
      'Pasör Çaprazı': 30,
      'Smaçör': 45,
      'Orta Oyuncu': 20,
      'Libero': 85,
    };

    Object.entries(rows).forEach(([position, y]) => {
      placeGroup(active.filter(p => p.position === position), y);
    });
  }

  return result;
}

export default function KadroPage() {
  const [sport, setSport] = useState<Sport>('football');
  const [players, setPlayers] = useState<Player[]>(() =>
    arrangePlayers(createPlayers('football'), 'football', '4-3-3', true)
  );
  const [formation, setFormation] = useState('4-3-3');
  const [courtColor, setCourtColor] = useState(courtColors.football);
  const [playerSize, setPlayerSize] = useState(44);
  const [gridEnabled, setGridEnabled] = useState(true);
  const [snapEnabled, setSnapEnabled] = useState(true);

  const [tactics, setTactics] = useState<Tactic[]>([]);
  const [tacticName, setTacticName] = useState('');
  const [loaded, setLoaded] = useState(false);

  const [newName, setNewName] = useState('');
  const [newNumber, setNewNumber] = useState('12');
  const [newPosition, setNewPosition] = useState('Kaleci');

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [editNumber, setEditNumber] = useState('1');
  const [editPosition, setEditPosition] = useState('');
  const [editColor, setEditColor] = useState('#facc15');
  const [editTransferNeeded, setEditTransferNeeded] = useState(false);

  const [guides, setGuides] = useState<{ x: number | null; y: number | null }>({
    x: null,
    y: null,
  });

  const selectedPlayer = players.find(p => p.id === editingId);
  const activePlayerCount = players.filter(p => p.onCourt).length;
  const isFootball = sport === 'football';
  const isVolleyball = sport === 'volleyball';

  useEffect(() => {
    try {
      const savedState = localStorage.getItem(STATE_KEY);
      const savedTactics = localStorage.getItem(TACTICS_KEY);

      if (savedState) {
        const data = JSON.parse(savedState);

        if (data.sport) setSport(data.sport);

        if (Array.isArray(data.players)) {
          setPlayers(data.players.map((p: Player) => ({
            ...p,
            onCourt: p.onCourt !== false,
            transferNeeded: p.transferNeeded === true,
          })));
        }

        if (data.formation) setFormation(data.formation);
        if (data.courtColor) setCourtColor(data.courtColor);
        if (data.playerSize) setPlayerSize(data.playerSize);
        if (typeof data.gridEnabled === 'boolean') setGridEnabled(data.gridEnabled);
        if (typeof data.snapEnabled === 'boolean') setSnapEnabled(data.snapEnabled);
      }

      if (savedTactics) {
        setTactics(JSON.parse(savedTactics));
      }
    } catch (error) {
      console.error('Kadro kayıtları yüklenemedi:', error);
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;

    const data = {
      sport,
      players,
      formation,
      courtColor,
      playerSize,
      gridEnabled,
      snapEnabled,
    };

    localStorage.setItem(STATE_KEY, JSON.stringify(data));
  }, [
    loaded,
    sport,
    players,
    formation,
    courtColor,
    playerSize,
    gridEnabled,
    snapEnabled,
  ]);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(TACTICS_KEY, JSON.stringify(tactics));
  }, [tactics, loaded]);

  function changeSport(next: Sport) {
    const nextFormation = formations[next][0];

    setSport(next);
    setFormation(nextFormation);
    setCourtColor(courtColors[next]);
    setNewPosition(positions[next][0]);
    setPlayers(arrangePlayers(createPlayers(next), next, nextFormation, true));
    setEditingId(null);
    setGuides({ x: null, y: null });
  }

  function changeFormation(value: string) {
    setFormation(value);
    setPlayers(old => arrangePlayers(old, sport, value, true));
  }

  function saveTactic() {
    const name = tacticName.trim();

    if (!name) {
      alert('Lütfen taktiğe bir isim ver.');
      return;
    }

    const tactic: Tactic = {
      id: Date.now(),
      name,
      sport,
      players: players.map(p => ({ ...p })),
      formation,
      courtColor,
      playerSize,
      gridEnabled,
      snapEnabled,
    };

    setTactics(old => [...old, tactic]);
    setTacticName('');
    alert('Taktiğin kaydedildi!');
  }

  function loadTactic(tactic: Tactic) {
    setSport(tactic.sport);
    setPlayers(tactic.players.map(p => ({ ...p })));
    setFormation(tactic.formation);
    setCourtColor(tactic.courtColor);
    setPlayerSize(tactic.playerSize);
    setGridEnabled(tactic.gridEnabled);
    setSnapEnabled(tactic.snapEnabled);
    setNewPosition(positions[tactic.sport][0]);
    setEditingId(null);
    alert(`"${tactic.name}" taktiği yüklendi.`);
  }

  function deleteTactic(id: number) {
    if (!confirm('Bu taktiği silmek istiyor musun?')) return;
    setTactics(old => old.filter(t => t.id !== id));
  }

  function addPlayer() {
    if (!newName.trim()) {
      alert('Lütfen oyuncu adını yaz.');
      return;
    }

    const id = Math.max(0, ...players.map(p => p.id)) + 1;

    const newPlayer: Player = {
      id,
      name: newName.trim(),
      number: Number(newNumber) || 0,
      position: newPosition,
      x: 50,
      y: 50,
      color: '#facc15',
      onCourt: true,
      transferNeeded: false,
    };

    setPlayers(old => arrangePlayers([...old, newPlayer], sport, formation));
    setNewName('');
    setNewNumber(String(id + 1));
  }

  function openEditor(player: Player) {
    setEditingId(player.id);
    setEditName(player.name);
    setEditNumber(String(player.number));
    setEditPosition(player.position);
    setEditColor(player.color);
    setEditTransferNeeded(player.transferNeeded);
  }

  function savePlayer() {
    if (!editName.trim()) {
      alert('Oyuncu adı boş olamaz.');
      return;
    }

    const updated = players.map(p =>
      p.id === editingId
        ? {
            ...p,
            name: editName.trim(),
            number: Number(editNumber) || 0,
            position: editPosition,
            color: editColor,
            transferNeeded: editTransferNeeded,
          }
        : p
    );

    setPlayers(arrangePlayers(updated, sport, formation));
    setEditingId(null);
  }

  function toggleCourtStatus(id: number) {
    setPlayers(old =>
      arrangePlayers(
        old.map(p => p.id === id ? { ...p, onCourt: !p.onCourt } : p),
        sport,
        formation,
        true
      )
    );
  }

  function deletePlayer(id: number) {
    setPlayers(old => old.filter(p => p.id !== id));
    setEditingId(null);
  }

  function getAlignedPosition(id: number, x: number, y: number) {
    let nextX = Math.max(4, Math.min(96, x));
    let nextY = Math.max(3, Math.min(97, y));
    let guideX: number | null = null;
    let guideY: number | null = null;

    if (snapEnabled) {
      const others = players.filter(p => p.id !== id && p.onCourt);

      for (const p of others) {
        if (Math.abs(p.x - nextX) < 2.5) {
          nextX = p.x;
          guideX = p.x;
          break;
        }
      }

      for (const p of others) {
        if (Math.abs(p.y - nextY) < 2.5) {
          nextY = p.y;
          guideY = p.y;
          break;
        }
      }

      if (gridEnabled && guideX === null) {
        const gridX = Math.round(nextX / 5) * 5;
        if (Math.abs(gridX - nextX) < 1.5) nextX = gridX;
      }

      if (gridEnabled && guideY === null) {
        const gridY = Math.round(nextY / 5) * 5;
        if (Math.abs(gridY - nextY) < 1.5) nextY = gridY;
      }
    }

    return { x: nextX, y: nextY, guides: { x: guideX, y: guideY } };
  }

  function handleDragOver(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();

    const id = Number(e.dataTransfer.getData('playerId'));
    if (!id) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    const aligned = getAlignedPosition(id, x, y);

    setGuides(aligned.guides);
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();

    const id = Number(e.dataTransfer.getData('playerId'));
    if (!id) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    const aligned = getAlignedPosition(id, x, y);

    setPlayers(old =>
      old.map(p => p.id === id
        ? { ...p, x: aligned.x, y: aligned.y }
        : p
      )
    );

    setGuides({ x: null, y: null });
  }

  return (
    <main className="min-h-screen bg-[#071426] text-white px-3 py-5 md:px-8 md:py-8">
      <div className="max-w-5xl mx-auto">

        <a href="/" className="text-yellow-400 hover:underline">
          ← Ana sayfaya dön
        </a>

        <div className="mt-6 mb-7">
          <h1 className="text-3xl md:text-4xl font-black">
            KADRO VE TAKTİK MERKEZİ
          </h1>
          <p className="text-gray-400 mt-2">
            Kadronu oluştur, taktiklerini kaydet ve daha sonra tekrar aç.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {sports.map(item => (
            <button
              key={item.id}
              onClick={() => changeSport(item.id)}
              className={`px-4 py-3 rounded-xl font-bold ${
                sport === item.id
                  ? 'bg-yellow-400 text-black'
                  : 'bg-slate-800 hover:bg-slate-700'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <section className="bg-slate-900 border border-slate-700 rounded-2xl p-4 mb-6">
          <h2 className="text-xl font-bold mb-3">Taktiklerim</h2>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              value={tacticName}
              onChange={e => setTacticName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && saveTactic()}
              placeholder="Taktiğe isim ver (Örn: Derbi 4-3-3)"
              className="flex-1 min-w-0 bg-slate-800 border border-slate-700 rounded-lg p-3"
            />
            <button
              onClick={saveTactic}
              className="bg-yellow-400 hover:bg-yellow-300 text-black font-black rounded-lg px-5 py-3"
            >
              Taktiği kaydet
            </button>
          </div>

          {tactics.length === 0 ? (
            <p className="text-gray-400 text-sm mt-4">
              Henüz kayıtlı taktiğin yok. Bir taktik oluşturup kaydedebilirsin.
            </p>
          ) : (
            <div className="mt-4 space-y-2">
              {tactics.map(tactic => (
                <div
                  key={tactic.id}
                  className="flex flex-wrap items-center justify-between gap-3 bg-slate-800 rounded-xl p-3"
                >
                  <div>
                    <p className="font-bold">{tactic.name}</p>
                    <p className="text-xs text-gray-400">
                      {sports.find(s => s.id === tactic.sport)?.label}
                      {' · '}
                      {tactic.formation}
                      {' · '}
                      {tactic.players.length} oyuncu
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => loadTactic(tactic)}
                      className="bg-green-700 hover:bg-green-600 rounded-lg px-3 py-2 text-sm font-bold"
                    >
                      Yükle
                    </button>
                    <button
                      onClick={() => deleteTactic(tactic.id)}
                      className="bg-red-700 hover:bg-red-600 rounded-lg px-3 py-2 text-sm font-bold"
                    >
                      Sil
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-slate-900 border border-slate-700 rounded-2xl p-3 md:p-5">
          <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
            <div>
              <h2 className="text-xl font-bold">
                {isFootball ? 'Futbol Sahası' : isVolleyball ? 'Voleybol Sahası' : 'Basketbol Parkesi'}
              </h2>
              <p className="text-gray-400 text-sm mt-1">
                {activePlayerCount} oyuncu sahada / {players.length} toplam oyuncu
              </p>
            </div>

            <div className="flex flex-wrap gap-2 items-center">
              <label className="flex items-center gap-2 text-xs text-gray-400">
                Saha rengi
                <input
                  type="color"
                  value={courtColor}
                  onChange={e => setCourtColor(e.target.value)}
                  className="w-10 h-9 bg-transparent cursor-pointer"
                />
              </label>

              <button
                onClick={() => setGridEnabled(v => !v)}
                className={`rounded-lg px-3 py-2 text-sm font-bold ${
                  gridEnabled ? 'bg-yellow-400 text-black' : 'bg-slate-700'
                }`}
              >
                Izgara {gridEnabled ? 'Açık' : 'Kapalı'}
              </button>

              <button
                onClick={() => setSnapEnabled(v => !v)}
                className={`rounded-lg px-3 py-2 text-sm font-bold ${
                  snapEnabled ? 'bg-yellow-400 text-black' : 'bg-slate-700'
                }`}
              >
                Mıknatıs {snapEnabled ? 'Açık' : 'Kapalı'}
              </button>

              <select
                value={formation}
                onChange={e => changeFormation(e.target.value)}
                className="bg-slate-800 border border-slate-600 rounded-lg p-2 text-sm"
              >
                {formations[sport].map(f => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col items-center">
            <div
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onDragLeave={() => setGuides({ x: null, y: null })}
              style={{ backgroundColor: courtColor }}
              className="relative w-full max-w-[440px] aspect-[3/5] overflow-hidden border-[3px] border-white/90 shadow-2xl"
            >
              {gridEnabled && (
                <div
                  className="absolute inset-0 pointer-events-none z-[5]"
                  style={{
                    backgroundImage: `
                      linear-gradient(to right, rgba(255,255,255,0.16) 1px, transparent 1px),
                      linear-gradient(to bottom, rgba(255,255,255,0.16) 1px, transparent 1px)
                    `,
                    backgroundSize: '5% 5%',
                  }}
                />
              )}

              {isFootball && (
                <>
                  <div className="absolute inset-[3%] border-2 border-white/80" />
                  <div className="absolute left-[3%] right-[3%] top-1/2 border-t-2 border-white/80" />
                  <div className="absolute w-[34%] aspect-square rounded-full border-2 border-white/80 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" />
                  <div className="absolute left-[24%] top-[3%] w-[52%] h-[17%] border-2 border-white/80" />
                  <div className="absolute left-[35%] top-[3%] w-[30%] h-[7%] border-2 border-white/80" />
                  <div className="absolute left-[24%] bottom-[3%] w-[52%] h-[17%] border-2 border-white/80" />
                  <div className="absolute left-[35%] bottom-[3%] w-[30%] h-[7%] border-2 border-white/80" />
                </>
              )}

              {!isFootball && !isVolleyball && (
                <>
                  <div className="absolute inset-[3%] border-2 border-white/90" />
                  <div className="absolute left-[3%] right-[3%] top-1/2 border-t-2 border-white/90" />
                  <div className="absolute w-[38%] aspect-square rounded-full border-2 border-white/90 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" />
                  <div className="absolute left-[25%] top-[3%] w-[50%] h-[17%] border-2 border-white/90" />
                  <div className="absolute left-[25%] bottom-[3%] w-[50%] h-[17%] border-2 border-white/90" />
                  <div className="absolute left-[38%] top-[3%] w-[24%] h-[9%] border-2 border-white/90" />
                  <div className="absolute left-[38%] bottom-[3%] w-[24%] h-[9%] border-2 border-white/90" />
                </>
              )}

              {isVolleyball && (
                <>
                  <div className="absolute inset-[3%] border-2 border-white/90" />
                  <div className="absolute left-[3%] right-[3%] top-1/2 border-t-[5px] border-white shadow-lg" />
                  <div className="absolute left-[3%] right-[3%] top-[33%] border-t-2 border-white/90" />
                  <div className="absolute left-[3%] right-[3%] top-[67%] border-t-2 border-white/90" />
                </>
              )}

              {guides.x !== null && (
                <div
                  className="absolute top-0 bottom-0 border-l-2 border-yellow-300 z-30 pointer-events-none"
                  style={{ left: `${guides.x}%` }}
                />
              )}

              {guides.y !== null && (
                <div
                  className="absolute left-0 right-0 border-t-2 border-yellow-300 z-30 pointer-events-none"
                  style={{ top: `${guides.y}%` }}
                />
              )}

              {players.filter(p => p.onCourt).map(player => (
                <div
                  key={player.id}
                  draggable
                  onDragStart={e => {
                    e.dataTransfer.setData('playerId', String(player.id));
                    e.dataTransfer.effectAllowed = 'move';
                  }}
                  onDragEnd={() => setGuides({ x: null, y: null })}
                  onContextMenu={e => {
                    e.preventDefault();
                    openEditor(player);
                  }}
                  style={{
                    left: `${player.x}%`,
                    top: `${player.y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className="absolute z-20 flex flex-col items-center cursor-grab active:cursor-grabbing select-none"
                  title="Sağ tıkla: Oyuncuyu düzenle"
                >
                  {player.transferNeeded ? (
                    <div
                      style={{
                        width: Math.max(68, playerSize + 24),
                        height: Math.max(34, playerSize * 0.75),
                      }}
                      className="rounded-full border-2 border-white bg-red-700 shadow-xl flex items-center justify-center text-white font-black text-xs tracking-wide"
                    >
                      TRANSFER
                    </div>
                  ) : (
                    <>
                      <div
                        style={{
                          backgroundColor: player.color,
                          width: playerSize,
                          height: playerSize,
                          fontSize: Math.max(11, playerSize * 0.36),
                        }}
                        className="rounded-full border-2 border-white shadow-xl flex items-center justify-center text-black font-black"
                      >
                        {player.number || '?'}
                      </div>

                      <span className="mt-1 bg-black/80 text-white text-[10px] md:text-xs font-bold px-1.5 py-0.5 rounded whitespace-nowrap max-w-[110px] truncate">
                        {player.name}
                      </span>
                    </>
                  )}
                </div>
              ))}
            </div>

            <div className="w-full max-w-[440px] mt-5 bg-slate-800 rounded-xl p-4">
              <div className="flex justify-between items-center mb-2">
                <label className="font-bold text-sm">Oyuncu boyutu</label>
                <span className="text-yellow-400 font-bold">{playerSize}px</span>
              </div>
              <input
                type="range"
                min="24"
                max="70"
                value={playerSize}
                onChange={e => setPlayerSize(Number(e.target.value))}
                className="w-full accent-yellow-400"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>Küçük</span>
                <span>Büyük</span>
              </div>
            </div>
          </div>

          <p className="text-center text-gray-400 text-xs mt-4">
            Oyuncuları sürükleyerek taşı. Düzenlemek için sağ tıkla.
          </p>
        </section>

        <section className="mt-6 bg-slate-900 border border-slate-700 rounded-2xl p-4 md:p-5">
          <h2 className="text-xl font-bold mb-4">Oyuncu ekle</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            <input
              value={newName}
              onChange={e => setNewName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addPlayer()}
              placeholder="Oyuncu adı"
              className="bg-slate-800 border border-slate-700 rounded-lg p-3 min-w-0"
            />

            <input
              type="number"
              value={newNumber}
              onChange={e => setNewNumber(e.target.value)}
              placeholder="Forma numarası"
              className="bg-slate-800 border border-slate-700 rounded-lg p-3 min-w-0"
            />

            <select
              value={newPosition}
              onChange={e => setNewPosition(e.target.value)}
              className="bg-slate-800 border border-slate-700 rounded-lg p-3 min-w-0"
            >
              {positions[sport].map(position => (
                <option key={position} value={position}>{position}</option>
              ))}
            </select>

            <button
              onClick={addPlayer}
              className="bg-yellow-400 hover:bg-yellow-300 text-black font-black rounded-lg p-3"
            >
              + Oyuncu ekle
            </button>
          </div>
        </section>

        <section className="mt-6 bg-slate-900 border border-slate-700 rounded-2xl p-4">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
            <h2 className="text-lg font-bold">
              Oyuncu listesi ({players.length})
            </h2>
            <span className="text-xs text-gray-400">
              {players.length - activePlayerCount} oyuncu saha dışında
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {players.map(player => (
              <div
                key={player.id}
                className={`flex flex-wrap items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                  player.onCourt ? 'bg-slate-800' : 'bg-slate-800/50 opacity-75'
                }`}
              >
                <button
                  onClick={() => openEditor(player)}
                  className="flex items-center gap-2"
                >
                  <span
                    className="w-5 h-5 rounded-full border border-white flex items-center justify-center text-black text-[10px] font-bold"
                    style={{ backgroundColor: player.color }}
                  >
                    {player.number || '?'}
                  </span>
                  <span>{player.name}</span>
                </button>

                {player.transferNeeded && (
                  <span className="bg-red-700 text-white text-[10px] font-black px-2 py-1 rounded">
                    TRANSFER
                  </span>
                )}

                <button
                  onClick={() => toggleCourtStatus(player.id)}
                  className={`rounded-md px-2 py-1 text-xs font-bold ${
                    player.onCourt
                      ? 'bg-red-700 hover:bg-red-600'
                      : 'bg-green-700 hover:bg-green-600'
                  }`}
                >
                  {player.onCourt ? 'Sahadan çıkar' : 'Sahaya al'}
                </button>
              </div>
            ))}
          </div>
        </section>

        {selectedPlayer && (
          <div
            className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
            onClick={() => setEditingId(null)}
          >
            <div
              className="w-full max-w-md bg-slate-900 border border-slate-600 rounded-2xl p-5 shadow-2xl max-h-[90vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-5">
                <h2 className="text-xl font-black">Oyuncuyu düzenle</h2>
                <button
                  onClick={() => setEditingId(null)}
                  className="text-gray-400 hover:text-white text-2xl"
                >
                  ×
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Oyuncu adı</label>
                  <input
                    autoFocus
                    value={editName}
                    onChange={e => setEditName(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Forma numarası</label>
                  <input
                    type="number"
                    value={editNumber}
                    onChange={e => setEditNumber(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Mevki / Pozisyon</label>
                  <select
                    value={editPosition}
                    onChange={e => setEditPosition(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3"
                  >
                    {positions[sport].map(position => (
                      <option key={position} value={position}>{position}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Forma rengi</label>
                  <input
                    type="color"
                    value={editColor}
                    onChange={e => setEditColor(e.target.value)}
                    className="w-full h-12 bg-slate-800 rounded-lg cursor-pointer"
                  />
                </div>

                <label className="flex items-center gap-3 bg-red-950/50 border border-red-800 rounded-xl p-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editTransferNeeded}
                    onChange={e => setEditTransferNeeded(e.target.checked)}
                    className="w-5 h-5 accent-red-500"
                  />
                  <span>
                    <span className="block font-bold text-red-300">
                      Transfer gerekli
                    </span>
                    <span className="block text-xs text-gray-400">
                      Oyuncuyu transfer listesinde işaretle.
                    </span>
                  </span>
                </label>
              </div>

              <div className="flex flex-wrap gap-2 mt-6">
                <button
                  onClick={savePlayer}
                  className="flex-1 bg-yellow-400 hover:bg-yellow-300 text-black font-bold rounded-lg p-3"
                >
                  Kaydet
                </button>

                <button
                  onClick={() => deletePlayer(selectedPlayer.id)}
                  className="bg-red-700 hover:bg-red-600 rounded-lg px-4 font-bold"
                >
                  Tamamen sil
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}
