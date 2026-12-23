// What search engines and link previews (WhatsApp, Facebook, LinkedIn) learn about each page.
import type { Metadata } from 'next'
import { type Course, currentPrice, lectureTotals } from './courses'
import { SITE_URL } from './site'

export const SITE_NAME = 'Learn4Skill Academy'
/** The home page's title in search results. Other pages get "<their title> | Learn4Skill Academy". */
export const HOME_TITLE = `${SITE_NAME} | Online Courses and Free Career Tools`
export const SITE_DESCRIPTION =
  'Learn new skills with online video courses, from beginner to career ready, and use free career tools such as an ATS friendly CV maker.'

/**
 * The site's own link preview picture, drawn by app/opengraph-image.tsx (keep the alt text the
 * same as there). Pages name it themselves, because a page that sets its own link preview
 * doesn't get that file's picture.
 */
const SITE_IMAGE = {
  url: '/opengraph-image',
  width: 1200,
  height: 630,
  alt: 'Learn4Skill Academy: online courses and free career tools',
}

/** Search results cut descriptions at about 155 characters, so longer ones end at a whole word. */
export function shortDescription(text: string, limit = 155) {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= limit) return clean
  return `${clean.slice(0, clean.lastIndexOf(' ', limit - 1)).replace(/[\s,.;:–-]+$/, '')}…`
}

/**
 * The title, description, main address and link preview of one public page. Each page sets
 * all of them together, because a page's own link preview replaces the layout's whole one.
 * Leave out `title` for the home page, which uses HOME_TITLE.
 */
export function pageMetadata({
  title,
  description,
  path,
  image,
}: {
  title?: string
  description: string
  /** The page's address, such as /courses. Search engines treat it as the one true address. */
  path: string
  /** The link preview picture. Without one, the site's own picture is used. */
  image?: string
}): Metadata {
  return {
    ...(title && { title }),
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: 'en_US',
      url: path,
      title: title ?? HOME_TITLE,
      description,
      images: [image ? { url: image, alt: title } : SITE_IMAGE],
    },
  }
}

/** Puts structured data for search engines on a page. `<` is escaped so the data can't end the script early. */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}

const organization = { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: SITE_NAME, url: SITE_URL }

/** Tells Google the site's name (shown above the result) and who runs it. Goes on the home page. */
export function siteData() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      organization,
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        name: SITE_NAME,
        alternateName: ['Learn4Skill', 'learn4skill.academy'],
        url: SITE_URL,
        publisher: { '@id': organization['@id'] },
      },
    ],
  }
}

/** Seconds as an ISO 8601 length, such as PT2H15M, which is how structured data writes it. */
function isoLength(seconds: number) {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.round((seconds % 3600) / 60)
  return `PT${hours ? `${hours}H` : ''}${minutes || !hours ? `${minutes}M` : ''}`
}

/** Describes a course page: the course itself, and where it sits in the site. */
export function courseData(course: Course & { category: string }) {
  const url = `${SITE_URL}/courses/${course.slug}`
  const { seconds } = lectureTotals(course.sections)
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: course.title,
      description: course.description,
      url,
      ...(course.image && { image: new URL(course.image, SITE_URL).href }),
      inLanguage: course.language,
      educationalLevel: course.level,
      ...(course.outcomes.length > 0 && { teaches: course.outcomes }),
      provider: { ...organization, sameAs: SITE_URL },
      ...(course.instructor && { instructor: { '@type': 'Person', name: course.instructor } }),
      offers: {
        '@type': 'Offer',
        category: course.price === 0 ? 'Free' : 'Paid',
        price: currentPrice(course),
        priceCurrency: 'LKR',
        availability: `https://schema.org/${course.comingSoon ? 'PreOrder' : 'InStock'}`,
        url,
      },
      hasCourseInstance: {
        '@type': 'CourseInstance',
        courseMode: 'Online',
        ...(seconds > 0 && { courseWorkload: isoLength(seconds) }),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Courses', item: `${SITE_URL}/courses` },
        {
          '@type': 'ListItem',
          position: 2,
          name: course.category || 'Category',
          item: `${SITE_URL}/courses?category=${encodeURIComponent(course.categoryId)}`,
        },
        { '@type': 'ListItem', position: 3, name: course.title },
      ],
    },
  ]
}

/** The list of courses on /courses, which Google can show as a carousel once there are three or more. */
export function courseListData(courses: Course[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: courses.map((course, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: `${SITE_URL}/courses/${course.slug}`,
    })),
  }
}
