import type { MetadataRoute } from 'next';
import { SITE_URL } from '../lib/siteIdentity';

// Served at /robots.txt. Allows everything on purpose: private routes are
// protected by middleware (a redirect to /login, or a 404 for the admin
// console), not by a Disallow line, and a Disallow list would name the very
// paths middleware declines to confirm exist.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/' }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
