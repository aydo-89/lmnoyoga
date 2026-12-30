'use client';

import { CONTACT_EMAIL } from './lib/email';

export default function ErrorPage() {
  return (
    <section role="alert" className="min-h-screen flex flex-col items-center justify-center px-6 py-32 text-center">
      <h1 className="font-display text-4xl md:text-5xl font-light text-[#f4f4f4]/90">This page did not load</h1>
      <button
        type="button"
        // A full reload, because Next's reset() reuses a page download that failed.
        onClick={() => window.location.reload()}
        className="mt-12 border border-[#f4f4f4]/30 hover:border-[#9DBBAE]/60 text-[#f4f4f4]/80 hover:text-[#f4f4f4] text-sm tracking-[0.3em] uppercase px-8 py-5 transition-all duration-700"
      >
        Try Again
      </button>
      <p className="mt-10 text-lg text-[#f4f4f4]/60">
        Still stuck? Email{' '}
        <a href={`mailto:${CONTACT_EMAIL}`} className="inline-block py-2 underline underline-offset-4 hover:text-[#f4f4f4]">
          {CONTACT_EMAIL}
        </a>
      </p>
    </section>
  );
}
