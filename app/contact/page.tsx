import type { Metadata } from 'next';
import EmailForm from '../components/EmailForm';
import ScrollReveal from '../components/ScrollReveal';
import { CONTACT_EMAIL } from '../lib/email';

export const metadata: Metadata = { title: 'Contact' };

const labelClass =
  'block text-sm tracking-[0.3em] uppercase text-[#f4f4f4]/60 mb-4 font-display font-medium';
const fieldClass =
  'w-full bg-transparent border-b border-[#f4f4f4]/40 focus:border-[#9DBBAE] text-[#f4f4f4]/90 font-display text-xl md:text-2xl py-4 transition-colors duration-700';

export default function Contact() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="pt-32 pb-12 md:pt-40 md:pb-20 px-6 lg:px-12">
        <div className="max-w-4xl mx-auto">
          <h1 className="font-display text-4xl md:text-5xl font-light tracking-editorial text-[#f4f4f4]/90 animate-fade-in opacity-0">
            Contact
          </h1>
        </div>
      </section>

      <div className="section-divider" />

      <section className="py-16 md:py-24 px-6 lg:px-12">
        <div className="max-w-2xl mx-auto">
          <EmailForm subject="Message from lmnoyoga.com" className="space-y-12">
            <ScrollReveal>
              <label htmlFor="name" className={labelClass}>
                Name
              </label>
              <input id="name" name="Name" type="text" required autoComplete="name" className={fieldClass} />
            </ScrollReveal>

            <ScrollReveal>
              <label htmlFor="email" className={labelClass}>
                Email
              </label>
              <input id="email" name="Email" type="email" required autoComplete="email" className={fieldClass} />
            </ScrollReveal>

            <ScrollReveal>
              <label htmlFor="message" className={labelClass}>
                Message
              </label>
              <textarea id="message" name="Message" required rows={4} className={`${fieldClass} resize-none`} />
            </ScrollReveal>

            <ScrollReveal>
              <button
                type="submit"
                aria-describedby="send-hint"
                className="hover-reveal-line border border-[#f4f4f4]/30 hover:border-[#9DBBAE]/60 text-[#f4f4f4]/80 hover:text-[#f4f4f4] text-sm tracking-[0.3em] uppercase px-12 py-5 transition-all duration-700"
              >
                Send
              </button>
              <p id="send-hint" className="mt-6 text-base text-[#f4f4f4]/60">
                Opens your email app with the message ready to send.
              </p>
            </ScrollReveal>
          </EmailForm>

          <ScrollReveal>
            <div className="mt-20 md:mt-32 border-t border-[#f4f4f4]/[0.04] pt-16 space-y-4">
              <p className="text-[#f4f4f4]/60 font-display text-lg">
                <a href={`mailto:${CONTACT_EMAIL}`} className="inline-block py-2 hover:text-[#9DBBAE] transition-colors duration-500">
                  {CONTACT_EMAIL}
                </a>
              </p>
              <p className="text-[#f4f4f4]/60 font-display text-lg">Minneapolis-St. Paul, Minnesota</p>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
