import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

/** Tells search engines what they may visit, and where the page list is: /robots.txt */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/admin' },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
