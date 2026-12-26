"use client";

import { useEffect, useState } from "react";

export default function TeamsPage() {
  const [data, setData] = useState<any>(null);

  async function load() {
    setData(null);
    try {
      const response = await fetch("/api/teams");
      setData(await response.json());
    } catch {
      setData({ error: "Takım verileri alınamadı." });
    }
  }

  useEffect(() => { load(); }, []);

  return (
    <main className="min-h-screen bg-[#07152f] p-6 text-white">
      <a href="/" className="text-yellow-300">← Ana sayfa</a>
      <h1 className="my-6 text-3xl font-bold">Fenerbahçe Takım Kimlikleri</h1>
      {!data ? <p>Takımlar aranıyor...</p> : (
        <>
          {data.error && <p>{data.error}</p>}
          {data.results?.map((group: any) => (
            <section key={group.sport} className="mb-5 rounded-xl bg-white/10 p-5">
              <h2 className="mb-3 text-xl font-bold">{group.sport}</h2>
              {group.teams?.length ? group.teams.map((team: any, i: number) => (
                <div key={i} className="mb-3 border-t border-white/10 pt-3">
                  <p className="font-semibold text-green-300">{team.name}</p>
                  <p className="text-sm text-slate-300">Takım ID: {team.id} · {typeof team.country === 'object' ? team.country?.name : team.country}</p>
                </div>
              )) : <p className="text-amber-300">Takım bulunamadı.</p>}
              {group.errors && Object.keys(group.errors).length > 0 && <pre>{JSON.stringify(group.errors)}</pre>}
            </section>
          ))}
        </>
      )}
      <button onClick={load} className="rounded-lg bg-yellow-400 px-5 py-3 font-bold text-black">Yeniden ara</button>
    </main>
  );
}
