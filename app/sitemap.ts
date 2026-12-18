import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'
import { getPublishedCourses } from '@/lib/store'

// Read again at most once an hour, so a new course reaches search engines without a redeploy.
export const revalidate = 3600

/** The list of public pages that search engines are asked to visit: /sitemap.xml */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ['/', '/courses', '/tools', '/tools/cv-maker', '/tools/subtitle-word-finder']
  const courses = await getPublishedCourses()

  return [
    ...pages.map((page) => ({ url: `${SITE_URL}${page === '/' ? '' : page}` })),
    ...courses.map((course) => ({
      url: `${SITE_URL}/courses/${course.slug}`,
      images: course.image ? [new URL(course.image, SITE_URL).href] : undefined,
    })),
  ]
}
