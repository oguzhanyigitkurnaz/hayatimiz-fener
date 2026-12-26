"use client";

import { useEffect, useState } from "react";

export default function CompetitionsPage() {
  const [data, setData] = useState<any>(null);

  async function load() {
    setData(null);
    try {
      const response = await fetch("/api/competitions");
      setData(await response.json());
    } catch {
      setData({ error: "Veriler alınamadı." });
    }
  }

  useEffect(() => { load(); }, []);

  return (
    <main className="min-h-screen bg-[#07152f] p-6 text-white">
      <a href="/" className="text-yellow-300">← Ana sayfa</a>
      <h1 className="my-6 text-3xl font-bold">Organizasyon Kontrolü</h1>
      <p className="mb-5 text-slate-300">API-Sports üzerinde 11 organizasyon aranıyor.</p>
      {!data ? <p>Organizasyonlar aranıyor, lütfen bekleyin...</p> : (
        <>
          {data.error && <p className="text-red-300">{data.error}</p>}
          {data.results?.map((item: any, i: number) => (
            <section key={i} className="mb-4 rounded-xl bg-white/10 p-4">
              <h2 className="font-bold">{item.sport} — {item.searched}</h2>
              {item.matches?.length ? item.matches.map((match: any, j: number) => (
                <div key={j} className="mt-3 border-t border-white/10 pt-3">
                  <p className="font-semibold text-green-300">{match.name} (ID: {match.id})</p>
                  <p className="text-sm text-slate-300">{match.country || "Ülke bilgisi yok"} · {match.type || "Tür belirtilmemiş"}</p>
                  <p className="mt-1 text-xs text-slate-400">Sezon bilgileri: {match.seasons?.map((s: any) => s.year).join(", ") || "Belirtilmemiş"}</p>
                </div>
              )) : <p className="mt-2 text-amber-300">Eşleşme bulunamadı. Arama adı veya API kapsamı kontrol edilmeli.</p>}
              {item.errors && Object.keys(item.errors).length > 0 && <pre className="mt-2 text-xs text-red-300">{JSON.stringify(item.errors)}</pre>}
            </section>
          ))}
        </>
      )}
      <button onClick={load} className="rounded-lg bg-yellow-400 px-5 py-3 font-bold text-black">Tekrar ara</button>
    </main>
  );
}
