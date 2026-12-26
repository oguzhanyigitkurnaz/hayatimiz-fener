import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const services = [
  { name: "Futbol", url: "https://v3.football.api-sports.io/status" },
  { name: "Basketbol", url: "https://v1.basketball.api-sports.io/status" },
  { name: "Voleybol", url: "https://v1.volleyball.api-sports.io/status" },
];

export async function GET() {
  const key = process.env.SPORTS_API_KEY;

  if (!key) {
    return NextResponse.json({
      configured: false,
      message: "API anahtarı bulunamadı."
    });
  }

  const results = await Promise.all(services.map(async (service) => {
    try {
      const response = await fetch(service.url, {
        headers: { "x-apisports-key": key },
        cache: "no-store"
      });
      const data = await response.json();
      const errors = data?.errors;
      const apiOk = response.ok &&
        (!errors || Object.keys(errors).length === 0);

      return {
        name: service.name,
        apiOk,
        status: response.status,
        message: apiOk ? "Bağlantı başarılı." : "Erişim veya abonelik kontrol edilmeli.",
        errors: errors || null
      };
    } catch {
      return {
        name: service.name,
        apiOk: false,
        message: "Bağlantı kurulamadı."
      };
    }
  }));

  return NextResponse.json({ configured: true, results });
}
