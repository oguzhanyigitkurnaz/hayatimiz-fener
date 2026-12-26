
import './globals.css';
import type { Metadata, Viewport } from 'next';

export const metadata: Metadata = {
  title: {
    default: 'Hayatımız Fener | Fenerbahçe Taraftar Platformu',
    template: '%s | Hayatımız Fener',
  },
  description:
    'Fenerbahçe futbol, basketbol ve voleybol branşlarının maçları, puan durumları, kadroları ve haberleri tek platformda.',
  applicationName: 'Hayatımız Fener',
  keywords: [
    'Fenerbahçe',
    'Fenerbahçe maçları',
    'Fenerbahçe kadro',
    'Fenerbahçe puan durumu',
    'Fenerbahçe haberleri',
  ],
  openGraph: {
    title: 'Hayatımız Fener',
    description: 'Fenerbahçe’nin tüm branşları tek platformda.',
    locale: 'tr_TR',
    type: 'website',
    siteName: 'Hayatımız Fener',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#080f20',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
