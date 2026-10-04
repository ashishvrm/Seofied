import type { Metadata } from 'next';
import { Instrument_Serif } from 'next/font/google';
import { cookies } from 'next/headers';
import { connection } from 'next/server';
import type { ReactNode } from 'react';
import { parseTheme, THEME_COOKIE } from '@/lib/theme/theme';
import '@/styles/globals.scss';
import { AppProviders } from './AppProviders';

const instrumentSerif = Instrument_Serif({ weight: '400', style: ['normal', 'italic'], subsets: ['latin'], variable: '--font-instrument-serif' });

export const metadata: Metadata = {
  title: { default: 'Seofied — Enterprise search intelligence', template: '%s · Seofied' },
  description: 'AI-powered SEO for agencies and enterprise teams.',
};

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  // Every page carries a per-request CSP nonce, so pages render per request.
  await connection();
  const theme = parseTheme((await cookies()).get(THEME_COOKIE)?.value);
  return (
    <html lang="en" data-theme={theme} className={instrumentSerif.variable}>
      <body>
        <AppProviders initialTheme={theme}>{children}</AppProviders>
      </body>
    </html>
  );
}
