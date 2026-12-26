"use client";

import { useEffect, useState } from "react";

export default function SportsCheck() {
  const [data, setData] = useState<any>(null);

  async function check() {
    setData(null);
    try {
      const response = await fetch("/api/sports-check");
      setData(await response.json());
    } catch {
      setData({ message: "Sunucuya ulaşılamadı." });
    }
  }

  useEffect(() => { check(); }, []);

  return (
    <main className="min-h-screen bg-[#07152f] p-8 text-white">
      <a href="/" className="text-yellow-300">← Ana sayfa</a>
      <h1 className="my-6 text-3xl font-bold">API Bağlantı Kontrolü</h1>
      {!data ? <p>Kontrol ediliyor...</p> : (
        <>
          {data.message && <p>{data.message}</p>}
          {data.results?.map((item: any) => (
            <div key={item.name} className="my-4 rounded-xl bg-white/10 p-5">
              <h2 className="text-xl font-bold">{item.name}</h2>
              <p className={item.apiOk ? "text-green-400" : "text-red-400"}>
                {item.message}
              </p>
              {item.errors && <pre>{JSON.stringify(item.errors, null, 2)}</pre>}
            </div>
          ))}
        </>
      )}
      <button onClick={check} className="mt-5 rounded-lg bg-yellow-400 px-5 py-3 font-bold text-black">
        Yeniden kontrol et
      </button>
    </main>
  );
}
