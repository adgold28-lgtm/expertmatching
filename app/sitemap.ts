import type { MetadataRoute } from 'next';
import { PUBLIC_PAGES, SITE_URL } from '../lib/siteIdentity';

// Served at /sitemap.xml. Lists the public marketing pages only: everything
// else sits behind a session or a signed token and is not meant to be indexed.
// /sitemap.xml is in middleware.ts PUBLIC_PATHS so an anonymous crawler can
// fetch it.
export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PAGES.map(path => ({
    url: path === '/' ? SITE_URL : `${SITE_URL}${path}`,
    changeFrequency: path === '/' || path === '/pricing' ? 'weekly' : 'monthly',
    priority: path === '/' ? 1 : path === '/about' || path === '/pricing' ? 0.8 : 0.5,
  }));
}
