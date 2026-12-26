
'use client';

import { useEffect } from 'react';

declare global {
  interface Window {
    broadage?: any[];
  }
}

export default function WomensBasketballStandingsTest() {
  useEffect(() => {
    const widgetConfig = {
      accountId: 'd2d66d21-7796-4d6c-a6d5-7fee80f9d915',
      bundleId: ['basketball-st'],
      widgets: {
        basketballStandings: [
          {
            element: 'womens-basketball-standings-widget',
            tournamentId: 17,
            options: {
              lang: 'tr-TR',
              theme: 'white'
            }
          }
        ]
      }
    };

    window.broadage = window.broadage || [];

    const existingScript = document.querySelector(
      'script[src*="cdn-saas.broadage.com/widgets/loader/loader.js"]'
    );

    if (!existingScript) {
      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://cdn-saas.broadage.com/widgets/loader/loader.js';
      document.head.appendChild(script);
    }

    window.broadage.push(widgetConfig);
  }, []);

  return (
    <main className="min-h-screen bg-[#071426] p-4 text-white">
      <h1 className="mb-6 text-2xl font-bold">
        KADIN BASKETBOL PUAN DURUMU
      </h1>

      <div
        id="womens-basketball-standings-widget"
        className="min-h-[400px] w-full overflow-hidden rounded-lg bg-white"
      />
    </main>
  );
}
