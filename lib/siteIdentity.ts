// lib/siteIdentity.ts — the one place the site's public identity lives.
//
// Three things read it: the metadata that needs an absolute origin (the root
// layout's metadataBase, each public page's canonical tag, app/sitemap.ts and
// app/robots.ts), the About page and marketing footer (who built ExpertMatch
// and where else to find them), and the JSON-LD blocks on the landing and
// About pages. Nothing here is secret and none of it is user data.
//
// The JSON-LD is emitted with next/script, which adds the tag in the browser,
// so it is in the rendered page (what Google reads) but not in the raw HTML.
// Putting it in the raw HTML takes dangerouslySetInnerHTML, which
// scripts/security-scan.sh fails on purpose; that trade is the founder's call.

/** Canonical origin, no trailing slash. Same resolution the root layout used. */
export const SITE_URL: string = (
  process.env.NEXT_PUBLIC_APP_URL?.trim() || 'https://expertmatch.fit'
).replace(/\/+$/, '');

/** The founder's other project. Linked from the About page and the footer. */
export const SOLAR_SCREENER_URL = 'https://solarscreener.net';

// Profile URLs match the ones on the founder's own site (confirmed by the
// founder 2026-12-01), so all three sites point at identical profiles.
export const FOUNDER = {
  name:      'Asher Goldstein',
  /** The full name the founder's own site uses; search engines treat it as the same person. */
  fullName:  'Asher Dean Goldstein',
  jobTitle:  'Founder',
  aboutPath: '/about',
  /**
   * The founder's own site. Linked from the About page and named in the
   * structured data, and deliberately NOT in the site-wide footer (founder
   * decision 2026-12-01: keep the product at arm's length from it).
   */
  website:   'https://asherdeangoldstein.com',
  /** Served from /public; both paths are in middleware.ts PUBLIC_PATHS. */
  headshot:  { jpg: '/asher-goldstein-headshot.jpg', webp: '/asher-goldstein-headshot-480.webp', size: 800 },
  links: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/asherdeangoldstein/' },
    { label: 'Substack', href: 'https://asherdeangoldstein.substack.com/' },
    { label: 'X',        href: 'https://x.com/asherdeangold' },
    { label: 'GitHub',   href: 'https://github.com/adgold28-lgtm' },
  ],
} as const;

/** The company's public business-registry listing (ExpertMatch LLC, Arkansas). */
const BUSINESS_LISTING_URL = 'https://www.bizapedia.com/ar/expertmatch-llc.html';

/** Every public, indexable page. app/sitemap.ts lists exactly these. */
export const PUBLIC_PAGES = [
  '/',
  '/pricing',
  '/about',
  '/request-access',
  '/contact',
  '/terms',
  '/privacy',
] as const;

// The same @id the founder's own site gives its Person node, so a crawler
// merges what the three sites say into one entity instead of three.
const PERSON_ID       = `${FOUNDER.website}/#person`;
const ORGANIZATION_ID = `${SITE_URL}/#organization`;

// schema.org nodes. The Person's `url` is the founder's own site; `sameAs`
// lists the profiles and the two About pages, so a crawler can tie all of them
// to one person.
const personNode = {
  '@type':       'Person',
  '@id':         PERSON_ID,
  name:          FOUNDER.name,
  alternateName: FOUNDER.fullName,
  url:           `${FOUNDER.website}/`,
  image:         `${SITE_URL}${FOUNDER.headshot.jpg}`,
  jobTitle:      FOUNDER.jobTitle,
  worksFor:      { '@id': ORGANIZATION_ID },
  sameAs: [
    ...FOUNDER.links.map(l => l.href),
    `${SITE_URL}${FOUNDER.aboutPath}`,
    `${SOLAR_SCREENER_URL}/about`,
  ],
};

const organizationNode = {
  '@type':   'Organization',
  '@id':     ORGANIZATION_ID,
  name:      'ExpertMatch',
  legalName: 'ExpertMatch LLC',
  url:       SITE_URL,
  founder:   { '@id': PERSON_ID },
  sameAs:    [BUSINESS_LISTING_URL],
};

/** Landing page: the company, its founder, and the site. */
export const HOME_JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    personNode,
    organizationNode,
    { '@type': 'WebSite', name: 'ExpertMatch', url: SITE_URL, publisher: { '@id': ORGANIZATION_ID } },
  ],
};

/** About page: a profile page whose subject is the founder. */
export const ABOUT_JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type':    'ProfilePage',
      url:        `${SITE_URL}${FOUNDER.aboutPath}`,
      name:       `About ${FOUNDER.name}`,
      mainEntity: { '@id': PERSON_ID },
    },
    personNode,
    organizationNode,
  ],
};
