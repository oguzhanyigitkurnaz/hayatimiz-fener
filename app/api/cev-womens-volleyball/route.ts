
import { NextResponse } from "next/server";
import * as cheerio from "cheerio";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const matches = [
  {
    match: "CLVW 43",
    url: "https://prod.cev.eu/match-centres/2027-european-cups-7/cev-champions-league-volley-2027-women/clvw-43-fenerbahce-medicana-istanbul-v-levallois-paris-saint-cloud/",
  },
  {
    match: "CLVW 41",
    url: "https://prod.cev.eu/match-centres/2027-european-cups-7/cev-champions-league-volley-2027-women/clvw-41-numia-vero-volley-milano-v-fenerbahce-medicana-istanbul/",
  },
  {
    match: "CLVW 45",
    url: "https://prod.cev.eu/match-centres/2027-european-cups-7/cev-champions-league-volley-2027-women/clvw-45-vasas-obuda-v-fenerbahce-medicana-istanbul/",
  },
  {
    match: "CLVW 47",
    url: "https://prod.cev.eu/match-centres/2027-european-cups-7/cev-champions-league-volley-2027-women/clvw-47-fenerbahce-medicana-istanbul-v-numia-vero-volley-milano/",
  },
];

async function inspect(match: (typeof matches)[number]) {
  try {
    const response = await fetch(match.url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });

    const html = await response.text();
    const $ = cheerio.load(html);

    const endpoints = new Set<string>();

    $("[data-score-endpoint]").each((_, element) => {
      const value = $(element).attr("data-score-endpoint");
      if (value) endpoints.add(value);
    });

    const regex = [
      ...html.matchAll(
        /data-score-endpoint=["']([^"']+)["']/gi
      ),
    ];

    regex.forEach((item) => endpoints.add(item[1]));

    const endpointList = [...endpoints];

    return {
      match: match.match,
      status: response.status,
      title: $("title").text().trim(),
      nodeIds: endpointList
        .map((endpoint) => endpoint.match(/nodeId=(\d+)/i)?.[1])
        .filter(Boolean),
      endpoints: endpointList,
    };
  } catch (error) {
    return {
      match: match.match,
      status: 0,
      error:
        error instanceof Error ? error.message : "Bağlantı hatası",
    };
  }
}

export async function GET() {
  const results = await Promise.all(matches.map(inspect));

  return NextResponse.json({
    success: true,
    source: "CEV maç merkezi kısa bağlantı kontrolü",
    results,
    checkedAt: new Date().toISOString(),
  });
}
