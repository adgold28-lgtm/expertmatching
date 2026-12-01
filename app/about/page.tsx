import type { Metadata } from 'next';
import Link from 'next/link';
import NavBar from '../../components/NavBar';
import MarketingFooter from '../../components/MarketingFooter';
import Script from 'next/script';
import { ABOUT_JSON_LD, FOUNDER, SOLAR_SCREENER_URL } from '../../lib/siteIdentity';

// About page.
//
// Who built ExpertMatch. An expert who gets a cold email signed with a first
// name, or a buyer doing diligence on a new vendor, should be able to find the
// person behind the product, their other work, and their public profiles in one
// place. Static: no session lookup of its own, no user data. Public via
// middleware.ts PUBLIC_PATHS.
//
// The bio states only what the founder has told us. Add employers, dates or
// credentials here only when the founder supplies them.

export const metadata: Metadata = {
  title: `About ${FOUNDER.name} — ExpertMatch`,
  description: `${FOUNDER.name} is the founder of ExpertMatch and the builder of Solar Screener. His work spans applied AI, consulting, and agricultural business and strategy.`,
  alternates: { canonical: '/about' },
  openGraph: {
    title: `About ${FOUNDER.name} — ExpertMatch`,
    description: `${FOUNDER.name} is the founder of ExpertMatch and the builder of Solar Screener.`,
    url: '/about',
    siteName: 'ExpertMatch',
    type: 'profile',
    images: [{
      url:    FOUNDER.headshot.jpg,
      width:  FOUNDER.headshot.size,
      height: FOUNDER.headshot.size,
      alt:    `${FOUNDER.name}, founder of ExpertMatch`,
    }],
  },
};

const GOLD = '#C6A75E';
const NAVY = '#0B1F3B';

const LABEL_CLASS = 'text-[10px] uppercase font-medium text-muted mb-3';
const LABEL_STYLE = { letterSpacing: '0.18em' } as const;
const BODY_CLASS  = 'text-[14px] text-ink leading-relaxed';
const BODY_STYLE  = { fontWeight: 300 } as const;
const LINK_CLASS  = 'text-navy underline hover:no-underline';

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col font-body" style={{ background: '#F7F9FC' }}>
      {/* Structured data: a profile page whose subject is the founder (lib/siteIdentity.ts). */}
      <Script id="ld-about" type="application/ld+json">
        {JSON.stringify(ABOUT_JSON_LD)}
      </Script>
      <NavBar activePath="about" />

      {/* ── Hero ── */}
      <section style={{ background: NAVY }} className="py-16 px-6 text-center">
        {/* A plain <img> on purpose: next/image is switched off (next.config.js),
            and a crawler indexes a real img element with its alt text. */}
        <picture>
          <source type="image/webp" srcSet={FOUNDER.headshot.webp} />
          <img
            src={FOUNDER.headshot.jpg}
            alt={`${FOUNDER.name}, founder of ExpertMatch`}
            width={FOUNDER.headshot.size}
            height={FOUNDER.headshot.size}
            decoding="async"
            className="mx-auto mb-6 rounded-full object-cover"
            style={{ width: '112px', height: '112px', border: `1px solid ${GOLD}66` }}
          />
        </picture>
        <p className="text-[10px] uppercase font-medium mb-4" style={{ color: GOLD, letterSpacing: '0.22em' }}>
          About
        </p>
        <h1 className="font-display text-cream mb-4" style={{ fontSize: 'clamp(1.8rem, 4vw, 2.6rem)', fontWeight: 500 }}>
          About {FOUNDER.name}
        </h1>
        <p className="text-cream/50 text-sm mx-auto" style={{ maxWidth: '420px', fontWeight: 300 }}>
          Founder of ExpertMatch. Builder of Solar Screener.
        </p>
      </section>

      {/* ── Body ── */}
      <main className="flex-1 py-16 px-6">
        <div className="max-w-xl mx-auto">

          <div className="bg-surface border border-frame px-6 sm:px-10 py-10">

            <section className="pb-8 border-b border-frame">
              <h2 className={LABEL_CLASS} style={LABEL_STYLE}>Bio</h2>
              <div className="space-y-4">
                <p className={BODY_CLASS} style={BODY_STYLE}>
                  {FOUNDER.name} is the founder of{' '}
                  <Link href="/" className={LINK_CLASS} style={{ fontWeight: 400 }}>ExpertMatch</Link>,
                  an expert network for private equity firms, family offices, consulting firms and
                  law firms. ExpertMatch sources the expert, runs the outreach, books the call and
                  bills it, with no account managers and no research fees.
                </p>
                <p className={BODY_CLASS} style={BODY_STYLE}>
                  His work is in applied AI. Matchy, the agent inside ExpertMatch, writes the
                  anonymized introduction, handles the expert&apos;s reply, asks about conflicts
                  and rate, and schedules the call. Every message it relays passes a compliance
                  screen first.
                </p>
                <p className={BODY_CLASS} style={BODY_STYLE}>
                  Asher&apos;s consulting experience shapes the product: a research team needs an
                  answer from someone who has done the job, and needs it this week. He also has a
                  standing interest in agricultural business and strategy, which meets his
                  software work in Solar Screener.
                </p>
              </div>
            </section>

            <section className="py-8 border-b border-frame">
              <h2 className={LABEL_CLASS} style={LABEL_STYLE}>Featured project</h2>
              <p className="font-display text-navy mb-2" style={{ fontSize: '1.25rem', fontWeight: 500 }}>
                <a href={SOLAR_SCREENER_URL} target="_blank" rel="noopener" className="hover:underline">
                  Solar Screener
                </a>
              </p>
              <p className={BODY_CLASS} style={BODY_STYLE}>
                Solar Screener is a free tool Asher built for screening ground-mount solar sites.
                Developers model IRR, NPV, LCOE and sensitivity across a 25-year cashflow, and
                landowners estimate what a solar lease on their property could pay. Production
                figures come from NREL PVWatts v8 and utility rates from the NREL Utility Rate
                Database, both pulled for the specific location. It lives at{' '}
                <a
                  href={SOLAR_SCREENER_URL}
                  target="_blank"
                  rel="noopener"
                  className={LINK_CLASS}
                  style={{ fontWeight: 400 }}
                >
                  solarscreener.net
                </a>
                .
              </p>
            </section>

            <section className="pt-8">
              <h2 className={LABEL_CLASS} style={LABEL_STYLE}>Links</h2>
              <ul className="space-y-2">
                <li className="text-[14px]">
                  <a
                    href={FOUNDER.website}
                    target="_blank"
                    rel="me noopener"
                    className={LINK_CLASS}
                    style={{ fontWeight: 400 }}
                  >
                    asherdeangoldstein.com
                  </a>
                  <span className="text-muted" style={{ fontWeight: 300 }}> (personal site)</span>
                </li>
                {FOUNDER.links.map(({ href, label }) => (
                  <li key={href} className="text-[14px]">
                    <a
                      href={href}
                      target="_blank"
                      rel="me noopener noreferrer"
                      className={LINK_CLASS}
                      style={{ fontWeight: 400 }}
                    >
                      {FOUNDER.name} on {label}
                    </a>
                  </li>
                ))}
                <li className="text-[14px]">
                  <a
                    href={SOLAR_SCREENER_URL}
                    target="_blank"
                    rel="noopener"
                    className={LINK_CLASS}
                    style={{ fontWeight: 400 }}
                  >
                    Solar Screener
                  </a>
                </li>
                <li className="text-[14px]">
                  <Link href="/" className={LINK_CLASS} style={{ fontWeight: 400 }}>
                    ExpertMatch
                  </Link>
                </li>
              </ul>
            </section>

          </div>

          <p className="mt-6 text-center text-[11px] text-muted" style={{ fontWeight: 300 }}>
            <Link href="/" className="hover:text-navy transition-colors">Home</Link>
            {' · '}
            <Link href="/contact" className="hover:text-navy transition-colors">Contact</Link>
            {' · '}
            <Link href="/request-access" className="hover:text-navy transition-colors">Request Access</Link>
          </p>

        </div>
      </main>

      <MarketingFooter activePath="/about" />
    </div>
  );
}
