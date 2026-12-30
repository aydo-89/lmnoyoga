import type { Metadata } from 'next';
import EmailForm from '../components/EmailForm';
import ScrollReveal from '../components/ScrollReveal';
import { CONTACT_EMAIL } from '../lib/email';

export const metadata: Metadata = { title: 'Offerings' };

const communityLinks = [
  {
    name: 'Community Aid Network MN',
    url: 'https://www.canmn.org/',
    description: 'Grassroots mutual aid in Minneapolis',
  },
  {
    name: 'Immigration Law Center',
    url: 'https://www.ilcm.org/',
    description: 'Immigration support and legal services',
  },
  {
    name: 'Smitten Kitten',
    url: 'https://www.smittenkittenonline.com/',
    description: 'Community-centered education and wellness',
  },
  {
    name: 'World Central Kitchen',
    url: 'https://wck.org/',
    description: 'Nourishing communities through food',
  },
];

export default function Offerings() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="pt-32 pb-12 md:pt-40 md:pb-20 px-6 lg:px-12">
        <div className="max-w-4xl mx-auto">
          <h1 className="font-display text-4xl md:text-5xl font-light tracking-editorial text-[#f4f4f4]/90 animate-fade-in opacity-0">
            Offerings
          </h1>
        </div>
      </section>

      <div className="section-divider" />

      {/* In Person — Heart Space */}
      <section id="in-person" className="py-16 md:py-32 px-6 lg:px-12">
        <div className="max-w-3xl mx-auto">
          <ScrollReveal>
            <div className="flex items-center gap-6 mb-10 md:mb-16">
              <div className="h-px flex-1 bg-[#f4f4f4]/5" />
              <h2 className="text-lg md:text-xl tracking-[0.5em] uppercase text-[#f4f4f4]/60 font-display">
                In Person
              </h2>
              <div className="h-px flex-1 bg-[#f4f4f4]/5" />
            </div>

            <div className="text-center">
              <h3 className="font-display text-3xl md:text-4xl font-light text-[#f4f4f4]/80 mb-4">
                Heart Space Studio
              </h3>
              <p className="text-[#f4f4f4]/60 text-lg mb-6">
                South Minneapolis
              </p>
              <p className="text-[#f4f4f4]/60 text-base mb-10 md:mb-12 max-w-lg mx-auto leading-relaxed">
                Kriya Yoga, Sound Bath + Yoga Nidra, Gentle Yoga, and Private Events.
                Register through Heart Space to reserve your spot.
                Check the schedule for donation-based sound baths that raise funds
                for community organizations.
              </p>
              <a
                href="https://www.heartspacetherapy.org/sound-bathing-with-liane-1"
                target="_blank"
                rel="noopener noreferrer"
                className="hover-reveal-line border border-[#f4f4f4]/30 hover:border-[#9DBBAE]/60 text-[#f4f4f4]/80 hover:text-[#f4f4f4] text-sm tracking-[0.3em] uppercase px-6 sm:px-12 py-5 transition-all duration-700 inline-block"
              >
                Register for Classes
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <p className="mt-8 text-[#f4f4f4]/60 text-base leading-relaxed">
                Opens the Heart Space site in a new tab. Page not loading? Email{' '}
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="inline-block py-2 underline underline-offset-4 hover:text-[#f4f4f4]"
                >
                  {CONTACT_EMAIL}
                </a>
              </p>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <div className="section-divider" />

      {/* Virtual — Coming Soon + Waitlist */}
      <section className="py-20 md:py-32 px-6 lg:px-12">
        <div className="max-w-3xl mx-auto">
          <ScrollReveal>
            <div className="flex items-center gap-6 mb-10 md:mb-16">
              <div className="h-px flex-1 bg-[#f4f4f4]/5" />
              <h2 className="text-lg md:text-xl tracking-[0.5em] uppercase text-[#f4f4f4]/60 font-display">
                Virtual
              </h2>
              <div className="h-px flex-1 bg-[#f4f4f4]/5" />
            </div>

            <div className="text-center">
              <p className="font-display text-3xl md:text-4xl font-light text-[#f4f4f4]/40 mb-12">
                Coming soon
              </p>

              <EmailForm
                subject="Virtual class waitlist"
                className="max-w-md mx-auto flex flex-col sm:flex-row gap-4"
              >
                <input
                  type="email"
                  name="Email"
                  required
                  aria-label="Email"
                  autoComplete="email"
                  placeholder="Email"
                  className="flex-1 min-w-0 bg-transparent border-b border-[#f4f4f4]/40 focus:border-[#9DBBAE] text-[#f4f4f4]/90 font-display text-lg py-3 transition-colors duration-700 placeholder:text-[#f4f4f4]/55"
                />
                <button
                  type="submit"
                  aria-describedby="waitlist-hint"
                  className="border border-[#f4f4f4]/30 hover:border-[#9DBBAE]/60 text-[#f4f4f4]/80 hover:text-[#f4f4f4] text-sm tracking-[0.3em] uppercase px-8 py-3 transition-all duration-700 shrink-0"
                >
                  Join Waitlist
                </button>
              </EmailForm>
              <p id="waitlist-hint" className="mt-6 text-base text-[#f4f4f4]/60">
                Opens your email app with the request ready to send.
              </p>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <div className="section-divider" />

      {/* Community Support */}
      <section id="community" className="py-24 px-6 lg:px-12">
        <div className="max-w-3xl mx-auto">
          <ScrollReveal>
            <div className="flex items-center gap-6 mb-12">
              <div className="h-px flex-1 bg-[#f4f4f4]/5" />
              <h2 className="text-xs tracking-[0.5em] text-center uppercase text-[#f4f4f4]/60 font-display">
                Community Support
              </h2>
              <div className="h-px flex-1 bg-[#f4f4f4]/5" />
            </div>

            <p className="text-[#f4f4f4]/60 text-lg leading-relaxed mb-10 text-center">
              Consider supporting these organizations doing meaningful work.
            </p>

            <div className="space-y-6">
              {communityLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/link flex items-center gap-6 hover:gap-8 transition-all duration-500"
                >
                  <div className="h-px w-6 bg-[#9DBBAE]/20 group-hover/link:w-12 group-hover/link:bg-[#9DBBAE]/40 transition-all duration-500" />
                  <div>
                    <span className="font-display text-xl text-[#f4f4f4]/80 group-hover/link:text-[#9DBBAE] transition-colors duration-500">
                      {link.name}
                    </span>
                    <span className="block text-sm text-[#f4f4f4]/60 mt-1">
                      {link.description}
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
