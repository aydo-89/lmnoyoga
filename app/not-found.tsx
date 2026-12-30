import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <section className="min-h-screen flex flex-col items-center justify-center px-6 py-32 text-center">
      <h1 className="font-display text-4xl md:text-5xl font-light text-[#f4f4f4]/90">Page not found</h1>
      <p className="mt-6 text-lg text-[#f4f4f4]/60">Classes and registration are on the offerings page.</p>
      <Link
        href="/offerings"
        className="mt-12 border border-[#f4f4f4]/30 hover:border-[#9DBBAE]/60 text-[#f4f4f4]/80 hover:text-[#f4f4f4] text-sm tracking-[0.3em] uppercase px-8 py-5 transition-all duration-700"
      >
        See Offerings
      </Link>
    </section>
  );
}
