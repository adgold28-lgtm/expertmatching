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

export const FOUNDER = {
  name:      'Asher Goldstein',
  jobTitle:  'Founder',
  aboutPath: '/about',
  /** The founder's own site: the home of their bio, writing and photographs. */
  website:   'https://asherdeangoldstein.com',
  links: [
    { label: 'LinkedIn', href: 'https://linkedin.com/in/asherdeangoldstein' },
    { label: 'Substack', href: 'https://substack.com/@ashergoldstein' },
    { label: 'GitHub',   href: 'https://github.com/adgold28-lgtm' },
  ],
} as const;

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

const PERSON_ID       = `${SITE_URL}${FOUNDER.aboutPath}#asher-goldstein`;
const ORGANIZATION_ID = `${SITE_URL}/#organization`;

// schema.org nodes. The Person's `url` is the About page, the page that is
// actually about them; `sameAs` lists the profiles and the About page of the
// personal site and the other project, so a crawler can tie all of them to one
// person.
const personNode = {
  '@type':  'Person',
  '@id':    PERSON_ID,
  name:     FOUNDER.name,
  url:      `${SITE_URL}${FOUNDER.aboutPath}`,
  jobTitle: FOUNDER.jobTitle,
  worksFor: { '@id': ORGANIZATION_ID },
  sameAs:   [FOUNDER.website, ...FOUNDER.links.map(l => l.href), `${SOLAR_SCREENER_URL}/about`],
};

const organizationNode = {
  '@type':  'Organization',
  '@id':    ORGANIZATION_ID,
  name:     'ExpertMatch',
  url:      SITE_URL,
  founder:  { '@id': PERSON_ID },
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
