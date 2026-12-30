'use client';

import './globals.css';
import ErrorPage from './error';

// Used when the shared layout itself fails, so it has to bring its own page shell.
export default function GlobalError(props: { error: Error; reset: () => void }) {
  return (
    <html lang="en">
      <body className="antialiased bg-[#0a0a0a] text-[#f4f4f4]">
        <main>
          <ErrorPage {...props} />
        </main>
      </body>
    </html>
  );
}
