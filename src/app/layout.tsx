import type { Metadata } from 'next';
import { connection } from 'next/server';
import { Instrument_Serif } from 'next/font/google';
import './globals.css';
import './pseudo.css';
import AppEngine from './AppEngine';

const serif = Instrument_Serif({ weight: '400', style: ['normal', 'italic'], subsets: ['latin'], variable: '--font-instrument-serif' });

export const metadata: Metadata = {
  title: 'Seofied — Enterprise search intelligence',
  description: 'AI-powered SEO for agencies and enterprise teams.',
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Every page carries a per-request CSP nonce, so pages render per request.
  await connection();
  return (
    <html lang="en" className={serif.variable}>
      <body>
        <AppEngine />
        {children}
      </body>
    </html>
  );
}
