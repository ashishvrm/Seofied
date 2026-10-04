import type { Metadata } from 'next';
import { Instrument_Serif } from 'next/font/google';
import './globals.css';
import './pseudo.css';
import AppEngine from './AppEngine';

const serif = Instrument_Serif({ weight: '400', style: ['normal', 'italic'], subsets: ['latin'], variable: '--font-instrument-serif' });

export const metadata: Metadata = {
  title: 'Seofied — Enterprise search intelligence',
  description: 'AI-powered SEO for agencies and enterprise teams.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={serif.variable}>
      <body>
        <AppEngine />
        {children}
      </body>
    </html>
  );
}
