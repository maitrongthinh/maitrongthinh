import type { MetadataRoute } from 'next';
import { notes, site } from '@/content/content';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${site.url}/`, priority: 1 },
    { url: `${site.url}/notes/`, priority: 0.6 },
    ...notes.map((n) => ({ url: `${site.url}/notes/${n.slug}/`, lastModified: n.date, priority: 0.5 })),
  ];
}
