import type { MetadataRoute } from 'next'
import { CANONICAL_SITE_URL } from '@/lib/public-seo'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/admin/', '/admin/*', '/api', '/api/', '/api/*'],
    },
    sitemap: `${CANONICAL_SITE_URL}/sitemap.xml`,
  }
}
