import type { MetadataRoute } from 'next';
import { ALL_PAGES } from '@/content/pages';
import { SITE_URL } from '@/content/site';

/**
 * The sitemap, generated from the page registry so a new route cannot be added
 * without appearing in it.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return ALL_PAGES.map((page) => ({
    url: `${SITE_URL}${page.path === '/' ? '' : page.path}`,
    lastModified,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));
}
