import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Hayatımız Fener',
  description: 'Fenerbahçe branşlarını tek çatı altında buluşturan taraftar platformu.'
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="tr"><body>{children}</body></html>;
}
