'use client';

import './globals.css';
import ErrorPage from './error';
import { cormorant } from './lib/font';

// Used when the shared layout itself fails, so it has to bring its own page shell.
export default function GlobalError() {
  return (
    <html lang="en" className={cormorant.variable}>
      <title>This page did not load — LMNO</title>
      <body className="antialiased bg-[#0a0a0a] text-[#f4f4f4]">
        <main>
          <ErrorPage />
        </main>
      </body>
    </html>
  );
}
