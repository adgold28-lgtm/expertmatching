import type { Metadata } from 'next';
import './globals.css';
import { fontVariables } from './fonts';
import { SITE_URL } from '../lib/siteIdentity';

// COPY_AUDIT 1.1 / 1.2 / 11.8. metadataBase resolves any relative metadata URL,
// and the openGraph/twitter blocks give every page a real link card when the URL
// is pasted into a Slack or an email — which is how an invite-only product
// spreads. app/icon.svg is the favicon Next serves for every route; the icons
// entry below points at that same file so the tag is present even when a client
// ignores the file-based convention. Still missing: an OG image.
// Canonical tags are NOT set here: a canonical in the root layout would be
// inherited by every route, so each public page sets its own `alternates`.
const SITE_TITLE = "ExpertMatch — Talk to the operators who've done it";
const SITE_DESCRIPTION =
  'Find the right industry expert and be on a call with them this week. We handle outreach, scheduling, and billing.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    siteName: 'ExpertMatch',
    url: SITE_URL,
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
  },
};

// -----------------------------------------------------------------------------
// RootLayout — wraps every route in the app (App Router root layout).
// Loads the two typefaces from app/fonts.ts as CSS variables (joined in
// globals.css, consumed by tailwind.config.js fontFamily.display/body) and sets the site-wide <head> metadata above.
// Renders no providers/nav/chrome of its own — those live in nested layouts.
// -----------------------------------------------------------------------------
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVariables}>
      <body className="font-body antialiased">{children}</body>
    </html>
  );
}
