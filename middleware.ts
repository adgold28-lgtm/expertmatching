import { NextRequest, NextResponse } from 'next/server';
import { isAuthEnabled, statusMayUseProduct } from './lib/auth';
import { updateSession } from './lib/supabase/middleware';

// -----------------------------------------------------------------------------
// Edge middleware — the single routing/auth gate in front of every request
// (matcher below excludes only _next/static, _next/image, favicon.ico).
// Decision order, evaluated top to bottom, first match wins:
//   1. PUBLIC_PREFIXES  -> pass through, no session lookup at all (see each
//      entry below for what protects that prefix instead of a session: a
//      signed token, a webhook signature, or route-level token gating).
//   2. updateSession()  -> refreshes/reads the Supabase session
//      (lib/supabase/middleware.ts). Role/status/
//      onboarding flags are read from user.app_metadata, which only the
//      service-role client can write (never client-settable).
//   3. isAuthEnabled() false (dev only) -> everything passes, no gating.
//   4. Signed-in user: disabled -> /login; admin-only path + non-admin ->
//      404 (never 403, so the console's existence isn't confirmed) with
//      X-Robots-Tag noindex on admin success; onboarding incomplete -> only
//      /onboarding, /api/onboarding, /api/auth/me, /api/auth/logout allowed,
//      everything else redirected/403'd; fully onboarded -> bounce off
//      APP_REDIRECT_PATHS ('/' and '/login') to /app, else pass.
//   5. No session: PUBLIC_PATHS pass; admin-only paths still 404 for
//      anonymous traffic; unauthenticated API calls get 401 JSON; unauthenticated
//      pages redirect to /login?next=<path>.
// -----------------------------------------------------------------------------

// Paths that bypass auth entirely — keep this list minimal.
const PUBLIC_PATHS = new Set([
  '/login',
  '/api/auth/login',
  '/api/auth/logout',
  '/api/auth/reset',
  '/',
  '/pricing',
  '/request-access',
  '/api/request-access',
  '/terms',
  '/privacy',
  '/contact',
  '/about',
  // Crawler files (app/sitemap.ts, app/robots.ts). Static, no user data; left
  // off this list an anonymous crawler is redirected to /login instead.
  '/sitemap.xml',
  '/robots.txt',
  // The favicon (app/icon.svg). Left off, a signed-out visitor's request for
  // it was redirected to /login, so public pages and search results had no icon.
  '/icon.svg',
  // The founder's headshot on /about (public/, lib/siteIdentity.ts). Exact
  // paths rather than a prefix, so nothing else in public/ becomes public.
  '/asher-goldstein-headshot.jpg',
  '/asher-goldstein-headshot-480.webp',
]);

// Path prefixes that bypass auth (public pages — no session required).
const PUBLIC_PREFIXES = [
  '/schedule/',              // expert-facing time picker — gated by the signed picker token
  '/api/schedule/',          // the picker's read/book endpoint — same token gate
  '/s/',                     // expert screening form — gated by the signed screening token
  '/api/s/',                 // the form's read/submit endpoint — same token gate
  // The Google Calendar OAuth round-trip an expert can start from the picker.
  // The PAGES under /availability/ are gone (the picker replaced them); these
  // two API routes keep the path only because the Google console's authorized
  // redirect URI points at it.
  '/api/availability/',      // GET .../[token]/google-auth and the OAuth callback
  '/api/webhooks/',          // Stripe and other provider webhooks — verified by payload signature
  '/payment/',               // public payment success/cancel pages
  '/signup/',                // legacy invite links redirect to /auth/set-password — kept for backward compat
  '/api/inbound-email',      // Resend inbound email webhook — verified by payload signature
  '/api/outreach/unsubscribe', // public email opt-out — gated by a signed opt-out token
  '/outreach/unsubscribed',  // opt-out confirmation page shown to the recipient
  '/api/jobs/',              // QStash-triggered background jobs — verified by QStash signature
  '/expert-onboarding/',     // expert Stripe Connect onboarding pages
  '/api/expert-onboarding/', // expert onboarding token exchange
  '/auth/',                  // set-password and other auth pages (token-gated at the route level)
  '/api/auth/set-password',  // set-password API — token-gated at the handler level
];

// Paths where authenticated + fully-onboarded users get bounced to the app.
const APP_REDIRECT_PATHS = new Set(['/', '/login']);

// Internal tools: platform admins only. Non-admins get a 404 (not a 403) so the
// routes' existence is not confirmed, and every response is marked noindex.
// The whole admin console sits behind this too. The API routes under
// /api/admin already run adminGuard themselves; this is defence in depth, and
// it turns a 403 into a 404 so the console's existence is never confirmed.
const ADMIN_ONLY_PREFIXES = [
  '/admin',
  '/api/admin',
];
const isAdminOnly = (pathname: string): boolean =>
  ADMIN_ONLY_PREFIXES.some(p => pathname === p || pathname.startsWith(p + '/'));

export async function middleware(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;

  // Webhooks, Stripe, expert-facing pages — always pass through without auth.
  // Skip Supabase refresh here too — these paths don't need session cookies.
  if (PUBLIC_PREFIXES.some(p => pathname.startsWith(p))) return NextResponse.next();

  // Refresh the Supabase session cookie and read the verified user.
  // Authorization metadata rides in app_metadata (service-role-written only).
  const { response, user, authUnavailable } = await updateSession(request);

  // In development, auth is optional — let everything through.
  if (!isAuthEnabled()) return response;

  // The session could not be VERIFIED — not the same as absent. Redirecting
  // here kicks a signed-in user to /login, which (verifying fine a moment
  // later) sends them to /app and off whatever page they were on. Pass the
  // request through instead: pages fetch their data through API routes, and
  // every API route runs its own guard, so nothing is served on trust. An
  // API request gets a 503 the client treats as transient, not a 401 it
  // would treat as "logged out".
  if (!user && authUnavailable) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'auth_unavailable' }, { status: 503 });
    }
    return response;
  }

  if (user) {
    const meta = user.app_metadata as {
      status?:              string;
      onboarding_complete?: boolean;
      role?:                string;
    };

    // Keep the outer project-route gate consistent with the route guards.
    if (!statusMayUseProduct(meta.status)) {
      // PUBLIC_PATHS first, and returned rather than fallen through: a blocked
      // session must be able to reach the way OUT. Without this, /login
      // redirects to /login (ERR_TOO_MANY_REDIRECTS — PUBLIC_PATHS is only
      // consulted in the no-session branch below, and APP_REDIRECT_PATHS would
      // bounce it to /app anyway) while /api/auth/logout answers 403, so the
      // user cannot clear the cookie that is blocking them. The onboarding gate
      // immediately below already makes the same allowance.
      if (PUBLIC_PATHS.has(pathname)) return response;
      return pathname.startsWith('/api/')
        ? NextResponse.json({ error: 'forbidden' }, { status: 403 })
        : NextResponse.redirect(new URL('/login', request.url));
    }

    // Internal tools are admin-only and never indexed.
    if (isAdminOnly(pathname)) {
      if (meta.role !== 'admin') {
        return pathname.startsWith('/api/')
          ? NextResponse.json({ error: 'not_found' }, { status: 404 })
          : new NextResponse(null, { status: 404 });
      }
      response.headers.set('X-Robots-Tag', 'noindex, nofollow');
      return response;
    }

    // Onboarding gate — new users must finish onboarding before the app.
    if (meta.onboarding_complete === false) {
      const onboardingAllowed =
        pathname.startsWith('/onboarding') ||
        pathname.startsWith('/api/onboarding') ||
        pathname === '/api/auth/me' ||       // stepper reads it for resume state
        pathname === '/api/auth/logout';
      if (!onboardingAllowed) {
        if (pathname.startsWith('/api/')) {
          return NextResponse.json({ error: 'onboarding_incomplete' }, { status: 403 });
        }
        return NextResponse.redirect(new URL('/onboarding', request.url));
      }
      return response;
    }

    // Fully authenticated — bounce off marketing/login, pass through elsewhere.
    // /login carries `next` when a guard sent the user there; a signed-in user
    // landing on it goes back to that page, not to /app. Relative paths only.
    if (APP_REDIRECT_PATHS.has(pathname)) {
      const rawNext = request.nextUrl.searchParams.get('next') ?? '';
      const next = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/app';
      return NextResponse.redirect(new URL(next, request.url));
    }
    return response;
  }

  // No session — public pages pass, everything else goes to login.
  if (PUBLIC_PATHS.has(pathname)) return response;

  // Internal tools never reveal themselves to anonymous traffic.
  if (isAdminOnly(pathname)) {
    return pathname.startsWith('/api/')
      ? NextResponse.json({ error: 'not_found' }, { status: 404 })
      : new NextResponse(null, { status: 404 });
  }

  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const loginUrl = new URL('/login', request.url);
  loginUrl.searchParams.set('next', pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon\\.ico).*)'],
};
