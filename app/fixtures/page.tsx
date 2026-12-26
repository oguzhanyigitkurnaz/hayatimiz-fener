"use client";

import { useEffect, useState } from "react";

export default function FixturesPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const response = await fetch("/api/fixtures", { cache: "no-store" });
      setData(await response.json());
    } catch {
      setData({ error: "Maç verileri alınamadı." });
    }
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  return (
    <main className="min-h-screen bg-[#07152f] p-5 text-white">
      <a href="/" className="text-yellow-300">← Ana sayfa</a>
      <h1 className="my-6 text-3xl font-black">Hayatımız Fener · Ortak Fikstür</h1>
      <p className="mb-5 text-slate-300">Dört A takımının 2026 sezonu maçları</p>
      <button onClick={load} className="mb-5 rounded-lg bg-yellow-400 px-5 py-2 font-bold text-black">
        Fikstürü yenile
      </button>
      {loading ? <p>Maçlar yükleniyor...</p> : data?.error ? <p>{data.error}</p> :
        data?.results?.map((group: any) => (
          <section key={group.team} className="mb-6 rounded-xl border border-white/10 bg-white/5 p-4">
            <h2 className="mb-3 text-xl font-bold text-yellow-300">{group.team}</h2>
            {group.error || (group.errors && Object.keys(group.errors).length > 0) ?
              <p className="text-amber-300">Veri erişimi kontrol edilmeli: {JSON.stringify(group.errors || group.error)}</p> :
              group.matches?.length ? group.matches.map((match: any, i: number) => (
                <div key={match.id || i} className="border-t border-white/10 py-3">
                  <p className="text-xs text-slate-400">
                    {match.date ? new Date(match.date).toLocaleString("tr-TR") : "Tarih belirtilmemiş"}
                  </p>
                  <p className="mt-1 font-semibold">
                    {match.home} <span className="px-2 text-yellow-300">
                      {match.homeScore ?? "-"} : {match.awayScore ?? "-"}
                    </span> {match.away}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">{match.status}</p>
                </div>
              )) : <p className="text-slate-300">Bu sorguda maç bulunamadı.</p>}
          </section>
        ))
      }
    </main>
  );
}
