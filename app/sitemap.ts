import type { MetadataRoute } from 'next'
import { SITE, transitions } from '@/lib/transitions'

/** The site's pages plus one entry per shipped transition. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE}/transitions`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE}/docs`, changeFrequency: 'monthly', priority: 0.8 },
    ...transitions
      .filter((t) => t.ready)
      .map((t) => ({ url: `${SITE}/transitions/${t.slug}`, changeFrequency: 'monthly' as const, priority: 0.7 })),
  ]
}
