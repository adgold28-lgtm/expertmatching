import Link from 'next/link';
import { createClient } from '../lib/supabase/server';
import SignOutButton from './SignOutButton';

// -----------------------------------------------------------------------------
// Marketing-site header (server component)
// Rendered at the top of the public pages (app/page.tsx, /pricing, /about,
// /terms, /privacy, /contact). Reads the Supabase session to switch the CTA between
// "Sign In" and "Open ExpertMatch" and to greet the user by first name; never
// throws if auth lookup fails (falls back to signed-out state). Carries no
// PII beyond the session's own email/first name, both already visible to the
// signed-in user.
// -----------------------------------------------------------------------------

const GOLD = '#C6A75E';
const NAVY = '#0B1F3B';

interface NavBarProps {
  activePath?: 'pricing' | 'about';
}

function displayName(email: string): string {
  const local = email.split('@')[0] ?? email;
  // If it looks like a name (john.smith, john_smith), take the first token
  const first = local.split(/[._]/)[0] ?? local;
  return first.charAt(0).toUpperCase() + first.slice(1);
}

export default async function NavBar({ activePath }: NavBarProps = {}) {
  let sessionEmail: string | null = null;
  let sessionFirstName: string | null = null;
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user?.email) {
      sessionEmail = user.email;
      const meta = user.app_metadata as { first_name?: string };
      sessionFirstName = meta.first_name ?? null;
    }
  } catch {
    sessionEmail = null;
  }

  return (
    <header style={{ background: NAVY, borderBottom: `2px solid ${GOLD}` }}>
      <div className="max-w-6xl mx-auto px-6 sm:px-10 py-4 flex items-center justify-between">
        <Link
          href="/"
          className="font-display text-cream font-semibold"
          style={{ letterSpacing: '0.15em', fontSize: '13px' }}
        >
          EXPERTMATCH
        </Link>
        <nav className="flex items-center gap-4 sm:gap-6">
          <Link
            href="/pricing"
            className="text-[11px] uppercase transition-colors"
            style={{
              letterSpacing: '0.14em',
              color: activePath === 'pricing' ? GOLD : 'rgba(255,255,255,0.6)',
              fontWeight: activePath === 'pricing' ? 500 : 400,
            }}
          >
            Pricing
          </Link>
          {/* A phone-width header has room for the wordmark, Pricing and the
              sign-in button and nothing more, so About shows from sm up; the
              footer links it at every width. */}
          <Link
            href="/about"
            className="hidden sm:inline text-[11px] uppercase transition-colors"
            style={{
              letterSpacing: '0.14em',
              color: activePath === 'about' ? GOLD : 'rgba(255,255,255,0.6)',
              fontWeight: activePath === 'about' ? 500 : 400,
            }}
          >
            About
          </Link>
          {sessionEmail ? (
            <div className="flex items-center gap-4">
              <Link
                href="/app"
                className="text-[11px] uppercase font-medium px-4 py-2 transition-colors"
                style={{ background: GOLD, color: NAVY, letterSpacing: '0.14em' }}
              >
                Open ExpertMatch
              </Link>
              <span
                className="text-[11px] hidden sm:block"
                style={{ color: 'rgba(255,255,255,0.6)', letterSpacing: '0.05em' }}
              >
                Welcome, {sessionFirstName ?? displayName(sessionEmail)}
              </span>
              <SignOutButton />
            </div>
          ) : (
            <Link
              href="/login"
              className="text-[11px] uppercase border px-4 py-2 transition-colors"
              style={{ letterSpacing: '0.14em', color: GOLD, borderColor: `${GOLD}40` }}
            >
              Sign In
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
