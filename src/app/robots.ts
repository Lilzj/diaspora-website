import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/content/site';

/**
 * robots.txt.
 *
 * Everything is public and everything should be indexed — there is no
 * authenticated area, no admin route and no private path to exclude. That is
 * the point of this site.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/' }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
