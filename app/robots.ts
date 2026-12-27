import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/transitions'

/** Everything public is crawlable except the bare preview frames and the lab. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/preview/', '/lab/', '/brand'] },
    sitemap: `${SITE}/sitemap.xml`,
  }
}
